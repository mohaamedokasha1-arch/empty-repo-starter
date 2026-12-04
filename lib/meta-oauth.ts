/**
 * Facebook Login for Business (OAuth) — "اربط صفحتك بضغطة واحدة".
 *
 * الهدف: صاحب البيزنس ميحتجش يدخل Meta for Developers ويجيب Page ID وتوكن
 * بنفسه. بيدوس زرار، يوافق على فيسبوك، وإحنا بنحفظ الـ Page ID والـ Instagram
 * Business Account ID وتوكن صفحة طويل الأمد في جدول channels.
 *
 * Environment variables:
 *   META_APP_ID              App Dashboard → App settings → Basic → App ID
 *   META_APP_SECRET          App Dashboard → App settings → Basic → App secret
 *   META_OAUTH_REDIRECT_URI  (optional) defaults to <origin>/api/meta/oauth/callback
 */

const GRAPH_VERSION = 'v21.0';
const GRAPH_BASE = `https://graph.facebook.com/${GRAPH_VERSION}`;
const OAUTH_DIALOG = `https://www.facebook.com/${GRAPH_VERSION}/dialog/oauth`;

/**
 * الصلاحيات اللي بنطلبها في الربط بضغطة واحدة:
 *  - pages_show_list / pages_read_engagement — عرض صفحات العميل
 *  - pages_manage_metadata                   — اشتراك التطبيق في الصفحة (webhook)
 *  - pages_messaging                         — قراءة والرد على رسائل الماسنجر
 *  - instagram_basic / instagram_manage_messages — نفس الحاجة للإنستجرام
 *  - business_management                     — الصفحات اللي ملك Business portfolio
 */
export const META_OAUTH_SCOPES = [
  'pages_show_list',
  'pages_read_engagement',
  'pages_manage_metadata',
  'pages_messaging',
  'business_management',
  'instagram_basic',
  'instagram_manage_messages',
] as const;

export interface MetaPage {
  id: string;
  name: string;
  /** Page Access Token — طويل الأمد لما بنجيبه بتوكن مستخدم طويل الأمد. */
  access_token: string;
  instagram_account_id: string | null;
  instagram_username: string | null;
}

export function getMetaAppId(): string {
  return (process.env.META_APP_ID ?? '').trim();
}

export function getMetaAppSecret(): string {
  return (process.env.META_APP_SECRET ?? '').trim();
}

/** هل إعدادات الـ OAuth موجودة على السيرفر؟ */
export function hasMetaOAuthConfig(): boolean {
  return Boolean(getMetaAppId() && getMetaAppSecret());
}

/** Redirect URI — لازم يطابق اللي متسجل في Meta حرف بحرف. */
export function resolveRedirectUri(requestUrl: string): string {
  const override = (process.env.META_OAUTH_REDIRECT_URI ?? '').trim();
  if (override) return override;
  return `${new URL(requestUrl).origin}/api/meta/oauth/callback`;
}

/** رابط صفحة موافقة فيسبوك. */
export function buildLoginUrl(redirectUri: string, state: string): string {
  const params = new URLSearchParams({
    client_id: getMetaAppId(),
    redirect_uri: redirectUri,
    state,
    response_type: 'code',
    scope: META_OAUTH_SCOPES.join(','),
  });
  return `${OAUTH_DIALOG}?${params.toString()}`;
}

type GraphResult<T> = { data: T | null; error: string | null };

async function graphGet<T>(url: string): Promise<GraphResult<T>> {
  try {
    const res = await fetch(url, { cache: 'no-store' });
    const json = (await res.json().catch(() => null)) as any;
    if (!res.ok) {
      return { data: null, error: json?.error?.message ?? `HTTP ${res.status}` };
    }
    return { data: json as T, error: null };
  } catch (err) {
    return { data: null, error: String(err) };
  }
}

/** 1) تحويل الـ code لـ access token قصير الأمد للمستخدم. */
export async function exchangeCodeForUserToken(
  code: string,
  redirectUri: string,
): Promise<GraphResult<{ access_token?: string; expires_in?: number }>> {
  const params = new URLSearchParams({
    client_id: getMetaAppId(),
    client_secret: getMetaAppSecret(),
    redirect_uri: redirectUri,
    code,
  });
  return graphGet(`${GRAPH_BASE}/oauth/access_token?${params.toString()}`);
}

/** 2) تحويل توكن المستخدم لتوكن طويل الأمد (٦٠ يوم) — توكنات الصفحات تبقى دائمة. */
export async function exchangeForLongLivedUserToken(
  userToken: string,
): Promise<GraphResult<{ access_token?: string; expires_in?: number }>> {
  const params = new URLSearchParams({
    grant_type: 'fb_exchange_token',
    client_id: getMetaAppId(),
    client_secret: getMetaAppSecret(),
    fb_exchange_token: userToken,
  });
  return graphGet(`${GRAPH_BASE}/oauth/access_token?${params.toString()}`);
}

/** 3) كل الصفحات اللي المستخدم أدمن فيها + حساب إنستجرام المرتبط بكل صفحة. */
export async function listPages(userToken: string): Promise<GraphResult<MetaPage[]>> {
  const params = new URLSearchParams({
    fields: 'id,name,access_token,instagram_business_account{id,username}',
    limit: '100',
    access_token: userToken,
  });
  const { data, error } = await graphGet<{ data?: any[] }>(
    `${GRAPH_BASE}/me/accounts?${params.toString()}`,
  );
  if (error || !data) return { data: null, error: error ?? 'unknown_error' };

  const pages: MetaPage[] = (Array.isArray(data.data) ? data.data : [])
    .filter((p) => p?.id && p?.access_token)
    .map((p) => ({
      id: String(p.id),
      name: typeof p.name === 'string' ? p.name : String(p.id),
      access_token: String(p.access_token),
      instagram_account_id: p?.instagram_business_account?.id
        ? String(p.instagram_business_account.id)
        : null,
      instagram_username: p?.instagram_business_account?.username
        ? String(p.instagram_business_account.username)
        : null,
    }));

  return { data: pages, error: null };
}

/**
 * 4) اشتراك التطبيق في الصفحة عشان الـ webhook يوصّل رسايلها.
 * من غير الخطوة دي البوت بيسكت لأن Meta مش بتبعت أحداث الصفحة.
 */
export async function subscribePageToApp(
  pageId: string,
  pageToken: string,
): Promise<{ ok: boolean; error?: string }> {
  const params = new URLSearchParams({
    subscribed_fields: 'messages,messaging_postbacks,messaging_optins',
    access_token: pageToken,
  });
  try {
    const res = await fetch(`${GRAPH_BASE}/${pageId}/subscribed_apps?${params.toString()}`, {
      method: 'POST',
    });
    const json = (await res.json().catch(() => null)) as any;
    if (!res.ok || json?.error) {
      return { ok: false, error: json?.error?.message ?? `HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}
