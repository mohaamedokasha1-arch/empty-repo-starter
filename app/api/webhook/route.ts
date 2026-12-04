import { NextResponse, after } from 'next/server';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createServiceClient, hasServiceConfig } from '@/lib/supabase/service';
import { generateAiReply, isGeminiConfigured } from '@/lib/gemini';
import { sendTextMessage, sendTypingOn } from '@/lib/meta';
import { randomBetween, sleep } from '@/lib/utils';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

type WebhookObject = 'page' | 'instagram';
type Platform = 'facebook' | 'instagram';

/** Sent when a customer sends a non-text message (image, sticker, …). */
const ATTACHMENT_REPLY =
  'عذراً، مش قادر أفتح المرفق دلوقتي 😅 يا ريت تكتب سؤالك نص وهرد عليك على طول.';

/** Sent if the AI service fails, so the customer never gets silence. */
const AI_FALLBACK_REPLY =
  'معلش جداً، في ضغط مؤقت عندي دلوقتي 🙏 ابعترلي رسالة تانية بعد شوية لو سمحت.';


/* ------------------------------------------------------------------ */
/* Signature check (X-Hub-Signature-256)                              */
/* ------------------------------------------------------------------ */

/**
 * يتحقق إن الطلب فعلاً جاي من Meta.
 * بيتفعّل تلقائيًا أول ما META_APP_SECRET يتحط في إعدادات السيرفر
 * (Meta بتطلب تفعيله لما التطبيق يتحول لـ Live). من غيره بنعدّي الطلب
 * عشان التطبيق يفضل شغال في وضع التطوير.
 */
function verifyMetaSignature(
  rawBody: string,
  header: string | null,
): 'ok' | 'skipped' | 'invalid' {
  const appSecret = (process.env.META_APP_SECRET ?? '').trim();
  if (!appSecret) return 'skipped';
  if (!header || !header.startsWith('sha256=')) return 'invalid';

  const expected = header.slice('sha256='.length).trim();
  const actual = createHmac('sha256', appSecret).update(rawBody, 'utf8').digest('hex');

  const a = Buffer.from(actual, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return 'invalid';
  return timingSafeEqual(a, b) ? 'ok' : 'invalid';
}

/* ------------------------------------------------------------------ */
/* GET — Webhook verification (Meta calls this once when subscribing) */
/* ------------------------------------------------------------------ */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  const verifyToken = process.env.META_VERIFY_TOKEN;

  if (mode === 'subscribe' && token && verifyToken && token === verifyToken) {
    // Meta expects the challenge value back as a plain-text body.
    return new NextResponse(challenge ?? '', {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  console.warn('[webhook] Verification failed. mode=', mode);
  return NextResponse.json({ error: 'Verification failed' }, { status: 403 });
}

/* ------------------------------------------------------------------ */
/* POST — Incoming events for BOTH Messenger and Instagram DMs        */
/* ------------------------------------------------------------------ */
export async function POST(request: Request) {
  // Read the raw body first: Meta signs exactly these bytes
  // (X-Hub-Signature-256 = sha256=<hmac of the raw payload with the App Secret>).
  const rawBody = await request.text();

  if (verifyMetaSignature(rawBody, request.headers.get('x-hub-signature-256')) === 'invalid') {
    console.warn('[webhook] Rejected: bad X-Hub-Signature-256.');
    return NextResponse.json({ error: 'Invalid signature' }, { status: 403 });
  }

  let body: any = null;
  try {
    body = JSON.parse(rawBody);
  } catch {
    body = null;
  }

  // Always answer Meta with 200 for anything we can't/shouldn't process,
  // to avoid endless redelivery storms.
  if (!body) return NextResponse.json({ received: true });

  const object = body.object as WebhookObject | undefined;
  if (object !== 'page' && object !== 'instagram') {
    return NextResponse.json({ received: true });
  }

  // Respond to Meta IMMEDIATELY, then finish the slow work — the typing
  // indicator, the 3–4s "human" pause, the Gemini call, the Graph send and the
  // DB writes — in the background.
  //
  // On Cloudflare Workers, Next.js `after()` is backed by `ctx.waitUntil()`:
  // the Worker stays alive (up to 30s) to finish the task while Meta has
  // already received its 200. Because Meta never sees a timeout, it will NOT
  // redeliver the event — which is exactly what used to cause duplicate
  // replies when the synchronous handler exceeded Meta's response window.
  scheduleBackground(() => processWebhookBody(body, object));

  return NextResponse.json({ received: true });
}

/**
 * Schedules `task` to run after the response is sent.
 *
 * Uses Next.js `after()` — which OpenNext maps to Cloudflare's `ctx.waitUntil()`
 * — with an inline fallback for runtimes that don't support it, so background
 * work is never silently dropped.
 */
function scheduleBackground(task: () => Promise<void>) {
  try {
    after(async () => {
      try {
        await task();
      } catch (err) {
        console.error('[webhook] background task failed:', err);
      }
    });
  } catch (err) {
    // `after()` unavailable (e.g. unsupported runtime) — process inline so the
    // customer still gets a reply (the previous synchronous behaviour).
    console.warn('[webhook] after() unavailable — processing inline.', err);
    task().catch((e) => console.error('[webhook] task failed:', e));
  }
}

/** The heavy lifting, now running in the background after the 200 is sent. */
async function processWebhookBody(body: any, object: WebhookObject) {
  if (!hasServiceConfig() || !isGeminiConfigured()) {
    console.error(
      '[webhook] Server not fully configured — missing SUPABASE_SERVICE_ROLE_KEY or GEMINI_API_KEY.',
    );
    return;
  }

  const supabase = createServiceClient();
  const platform: Platform = object === 'page' ? 'facebook' : 'instagram';

  for (const entry of Array.isArray(body.entry) ? body.entry : []) {
    for (const event of Array.isArray(entry?.messaging) ? entry.messaging : []) {
      try {
        await handleEvent(supabase, event, platform);
      } catch (err) {
        console.error('[webhook] Failed to handle event:', err);
      }
    }
  }
}

/* ------------------------------------------------------------------ */
/* Event processing pipeline                                          */
/* ------------------------------------------------------------------ */
async function handleEvent(supabase: any, event: any, platform: Platform) {
  const message = event?.message;
  const senderId: string | undefined = event?.sender?.id;
  const recipientId: string | undefined = event?.recipient?.id;

  // Ignore non-message events (deliveries, reads, postbacks, …).
  if (!message || !senderId || !recipientId) return;

  // Ignore echoes (messages the page/agent itself sent).
  if (message.is_echo) return;

  // Ignore duplicates — Meta redelivers events that time out.
  const externalId: string | null = message.mid ?? null;
  if (externalId) {
    const { data: existing } = await supabase
      .from('messages')
      .select('id')
      .eq('external_id', externalId)
      .limit(1);
    if (existing && existing.length > 0) return;
  }

  // Find the RaddAI channel that owns this recipient
  // (Facebook Page ID for Messenger, Instagram Business Account ID for DMs).
  const idColumn = platform === 'facebook' ? 'facebook_page_id' : 'instagram_account_id';
  const { data: channel } = await supabase
    .from('channels')
    .select('*')
    .eq(idColumn, recipientId)
    .maybeSingle();

  if (!channel) return;

  // Respect the per-platform bot toggle.
  const botEnabled =
    platform === 'facebook' ? channel.fb_bot_enabled : channel.ig_bot_enabled;
  if (!botEnabled) return;

  const text: string =
    typeof message.text === 'string' ? message.text.trim() : '';

  // Non-text message (image, sticker, …) → politely ask the customer to type.
  if (!text) {
    await sendTextMessage(channel.page_access_token, senderId, ATTACHMENT_REPLY);
    await supabase.from('messages').insert({
      user_id: channel.user_id,
      channel_id: channel.id,
      platform,
      sender_id: senderId,
      role: 'customer',
      content: '[مرفق بدون نص]',
      external_id: externalId,
    });
    await supabase.from('messages').insert({
      user_id: channel.user_id,
      channel_id: channel.id,
      platform,
      sender_id: senderId,
      role: 'agent',
      content: ATTACHMENT_REPLY,
    });
    return;
  }

  // Conversation memory: last 6 messages for this sender + platform.
  const { data: historyRows } = await supabase
    .from('messages')
    .select('role, content')
    .eq('user_id', channel.user_id)
    .eq('sender_id', senderId)
    .eq('platform', platform)
    .order('created_at', { ascending: false })
    .limit(6);
  const history = (historyRows ?? []).reverse();

  // Save the customer's message.
  await supabase.from('messages').insert({
    user_id: channel.user_id,
    channel_id: channel.id,
    platform,
    sender_id: senderId,
    role: 'customer',
    content: text,
    external_id: externalId,
  });

  // Human-like behavior: typing indicator + a natural 3–4 second pause.
  await sendTypingOn(channel.page_access_token, senderId);
  await sleep(randomBetween(3000, 4000));

  // Generate the reply with Gemini (system prompt + knowledge base + history).
  let reply: string | null = null;
  try {
    reply = await generateAiReply({
      message: text,
      history,
      businessInfo: channel.business_info,
      toneNotes: channel.tone_notes,
    });
  } catch (err) {
    console.error('[webhook] Gemini error:', err);
  }
  const finalReply = reply ?? AI_FALLBACK_REPLY;

  // Send the reply back through the Meta Graph API (Messenger & Instagram).
  const result = await sendTextMessage(channel.page_access_token, senderId, finalReply);

  if (result.ok) {
    await supabase.from('messages').insert({
      user_id: channel.user_id,
      channel_id: channel.id,
      platform,
      sender_id: senderId,
      role: 'agent',
      content: finalReply,
    });
  } else {
    console.error('[webhook] Failed to deliver reply to Meta:', result.error);
  }
}