/** Platforms a message can come from. `test` is used by the in-dashboard test chat. */
export type Platform = 'facebook' | 'instagram' | 'test';

/** `customer` = incoming message, `agent` = AI reply saved by RaddAI. */
export type MessageRole = 'customer' | 'agent';

/** One row per business owner — links their Meta Page / IG account + knowledge base. */
export interface Channel {
  id: string;
  user_id: string;
  facebook_page_id: string | null;
  instagram_account_id: string | null;
  page_access_token: string;
  fb_bot_enabled: boolean;
  ig_bot_enabled: boolean;
  business_info: string | null;
  tone_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  user_id: string;
  channel_id: string | null;
  platform: Platform;
  /** PSID (Messenger) or IGSID (Instagram) of the customer. */
  sender_id: string;
  sender_name: string | null;
  role: MessageRole;
  content: string;
  /** Meta message id (`mid`) — used to ignore webhook redeliveries. */
  external_id: string | null;
  created_at: string;
}