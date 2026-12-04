/**
 * Minimal Meta Graph API client (v21.0).
 * The Send API endpoint `/me/messages` works for BOTH Facebook Messenger
 * (recipient = PSID) and Instagram DMs (recipient = IGSID) as long as the
 * Page Access Token has the right permissions.
 */

const GRAPH_VERSION = 'v21.0';
const GRAPH_BASE = `https://graph.facebook.com/${GRAPH_VERSION}`;

export interface SendResult {
  ok: boolean;
  error?: string;
}

async function postToGraph(
  path: string,
  accessToken: string,
  payload: Record<string, unknown>,
): Promise<SendResult> {
  const url = `${GRAPH_BASE}${path}?access_token=${encodeURIComponent(accessToken)}`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = (await res.json().catch(() => null)) as
      | { error?: { message?: string } }
      | null;

    if (!res.ok) {
      const message = data?.error?.message ?? `HTTP ${res.status}`;
      console.error(`[meta] Graph API error on ${path}:`, message);
      return { ok: false, error: message };
    }
    return { ok: true };
  } catch (err) {
    console.error(`[meta] Network error calling ${path}:`, err);
    return { ok: false, error: String(err) };
  }
}

/** Sends a text reply to a Messenger user (PSID) or Instagram user (IGSID). */
export async function sendTextMessage(
  accessToken: string,
  recipientId: string,
  text: string,
): Promise<SendResult> {
  return postToGraph('/me/messages', accessToken, {
    recipient: { id: recipientId },
    message: { text },
  });
}

/**
 * Shows the animated "typing…" indicator before replying.
 * Supported sender action on both Messenger and Instagram.
 */
export async function sendTypingOn(
  accessToken: string,
  recipientId: string,
): Promise<SendResult> {
  return postToGraph('/me/messages', accessToken, {
    recipient: { id: recipientId },
    sender_action: 'typing_on',
  });
}