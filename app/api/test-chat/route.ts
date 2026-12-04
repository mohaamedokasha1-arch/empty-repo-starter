import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasSupabaseConfig } from '@/lib/supabase/env';
import { generateAiReply, isGeminiConfigured } from '@/lib/gemini';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/** Fixed pseudo-sender used to store test-chat history in `messages`. */
const TEST_SENDER_ID = 'dashboard-test';

/**
 * POST /api/test-chat — "Test Agent" chat box in the dashboard.
 * Runs the same AI pipeline as the live webhook (knowledge base + tone +
 * last 6 messages of memory) so the owner can rehearse before going live.
 */
export async function POST(request: Request) {
  if (!hasSupabaseConfig()) {
    return NextResponse.json(
      { error: 'إعدادات Supabase ناقصة في متغيرات البيئة.' },
      { status: 500 },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { error: 'غير مصرح — سجّل الدخول الأول.' },
      { status: 401 },
    );
  }

  let message = '';
  try {
    const body = await request.json();
    message = typeof body?.message === 'string' ? body.message.trim() : '';
  } catch {
    message = '';
  }
  if (!message) {
    return NextResponse.json({ error: 'الرسالة فاضية.' }, { status: 400 });
  }

  const { data: channel } = await supabase
    .from('channels')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  // Memory: last 6 test messages for this owner.
  const { data: historyRows } = await supabase
    .from('messages')
    .select('role, content')
    .eq('user_id', user.id)
    .eq('platform', 'test')
    .eq('sender_id', TEST_SENDER_ID)
    .order('created_at', { ascending: false })
    .limit(6);
  const history = (historyRows ?? []).reverse();

  await supabase.from('messages').insert({
    user_id: user.id,
    channel_id: channel?.id ?? null,
    platform: 'test',
    sender_id: TEST_SENDER_ID,
    role: 'customer',
    content: message,
  });

  let reply: string;
  if (!isGeminiConfigured()) {
    reply = 'محتاج تضيف GEMINI_API_KEY في متغيرات البيئة عشان أقدر أرد 🙂';
  } else {
    try {
      reply = await generateAiReply({
        message,
        history,
        businessInfo: channel?.business_info ?? null,
        toneNotes: channel?.tone_notes ?? null,
      });
    } catch (err) {
      console.error('[test-chat] Gemini error:', err);
      reply = 'معلش، حصلت مشكلة مؤقتة في توليد الرد. جرّب تاني بعد شوية.';
    }
  }

  await supabase.from('messages').insert({
    user_id: user.id,
    channel_id: channel?.id ?? null,
    platform: 'test',
    sender_id: TEST_SENDER_ID,
    role: 'agent',
    content: reply,
  });

  return NextResponse.json({ reply });
}

/** DELETE /api/test-chat — clears the test conversation only. */
export async function DELETE() {
  if (!hasSupabaseConfig()) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 500 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await supabase
    .from('messages')
    .delete()
    .eq('user_id', user.id)
    .eq('platform', 'test')
    .eq('sender_id', TEST_SENDER_ID);

  return NextResponse.json({ ok: true });
}