import type { SupabaseClient } from '@supabase/supabase-js';
import { subscribePageToApp, type MetaPage } from './meta-oauth';

/**
 * حفظ صفحة في حساب صاحب البيزنس + اشتراك التطبيق فيها.
 * مستخدم في مسار الـ OAuth (صفحة واحدة) وفي صفحة اختيار الصفحة (أكتر من صفحة).
 */

export const OAUTH_STATE_COOKIE = 'raddai_oauth_state';
export const OAUTH_PAGES_COOKIE = 'raddai_oauth_pages';
/** عمر الكوكيز المؤقتة: ١٥ دقيقة كفاية لإكمال الربط. */
export const OAUTH_COOKIE_MAX_AGE = 900;
/** أقصى عدد صفحات بنحفظها مؤقتًا في الكوكي (حد حجم الكوكي). */
export const MAX_PENDING_PAGES = 5;

export function cookieOptions(maxAge: number = OAUTH_COOKIE_MAX_AGE) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  };
}

export function encodePages(pages: MetaPage[]): string {
  return encodeURIComponent(JSON.stringify(pages.slice(0, MAX_PENDING_PAGES)));
}

export function decodePages(raw: string | undefined | null): MetaPage[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(decodeURIComponent(raw));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p): p is MetaPage => Boolean(p && typeof p.id === 'string' && typeof p.access_token === 'string'),
    );
  } catch {
    return [];
  }
}

export interface ConnectResult {
  ok: boolean;
  /** هل اتشترك التطبيق في الصفحة (webhook)؟ */
  subscribed?: boolean;
  error?: string;
}

export async function connectPage(
  supabase: SupabaseClient,
  userId: string,
  page: MetaPage,
): Promise<ConnectResult> {
  const { data: existing } = await supabase
    .from('channels')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  const payload = {
    user_id: userId,
    facebook_page_id: page.id,
    instagram_account_id: page.instagram_account_id,
    page_access_token: page.access_token,
    // الربط بضغطة واحدة معناه إنه عايز البوت شغال — بنفعّل الاتنين
    // (الإنستجرام بس لو فيه حساب مرتبط بالصفحة).
    fb_bot_enabled: true,
    ig_bot_enabled: Boolean(page.instagram_account_id),
  };

  const { error } = existing
    ? await supabase.from('channels').update(payload).eq('id', existing.id)
    : await supabase.from('channels').insert(payload);

  if (error) {
    console.error('[meta-connect] save channel failed:', error.message);
    const duplicate =
      error.message.includes('duplicate key') || error.message.includes('_key');
    return {
      ok: false,
      error: duplicate
        ? 'الصفحة دي مربوطة بحساب تاني على RaddAI. جرّب صفحة تانية أو كلّم الدعم.'
        : error.message,
    };
  }

  // لازم نشترك في الصفحة، وإلا Meta مش هتبعت أحداث رسايلها للـ webhook.
  const subscribed = await subscribePageToApp(page.id, page.access_token);
  if (!subscribed.ok) {
    console.error('[meta-connect] subscribe page failed:', subscribed.error);
  }

  return { ok: true, subscribed: subscribed.ok };
}
