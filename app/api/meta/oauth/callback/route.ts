import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { hasSupabaseConfig } from '@/lib/supabase/env';
import {
  exchangeCodeForUserToken,
  exchangeForLongLivedUserToken,
  hasMetaOAuthConfig,
  listPages,
  resolveRedirectUri,
} from '@/lib/meta-oauth';
import {
  OAUTH_PAGES_COOKIE,
  OAUTH_STATE_COOKIE,
  connectPage,
  cookieOptions,
  encodePages,
} from '@/lib/meta-connect';

export const dynamic = 'force-dynamic';

/** رجوع للداشبورد برسالة واضحة بدل صفحة خطأ. */
function backToDashboard(request: Request, params: Record<string, string>) {
  const url = new URL('/dashboard', request.url);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const response = NextResponse.redirect(url);
  response.cookies.set(OAUTH_STATE_COOKIE, '', cookieOptions(0));
  return response;
}

/**
 * GET /api/meta/oauth/callback
 * Meta بترجّع هنا بعد موافقة صاحب الصفحة.
 *  1) بنحوّل الـ code لتوكن مستخدم
 *  2) بنمدّه لتوكن طويل الأمد
 *  3) بنجيب الصفحات (+ حساب إنستجرام المرتبط)
 *  4) صفحة واحدة → بنربطها على طول | أكتر من صفحة → صفحة اختيار
 */
export async function GET(request: Request) {
  const url = new URL(request.url);

  if (!hasMetaOAuthConfig()) return backToDashboard(request, { meta_error: 'config' });
  if (!hasSupabaseConfig()) return NextResponse.redirect(new URL('/login', request.url));

  const cookieStore = await cookies();
  const storedState = cookieStore.get(OAUTH_STATE_COOKIE)?.value;
  const state = url.searchParams.get('state');

  if (url.searchParams.get('error')) {
    console.warn('[meta-oauth] user denied or error:', url.searchParams.get('error'));
    return backToDashboard(request, { meta_error: 'denied' });
  }
  if (!state || !storedState || state !== storedState) {
    return backToDashboard(request, { meta_error: 'state' });
  }

  const code = url.searchParams.get('code');
  if (!code) return backToDashboard(request, { meta_error: 'code' });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL('/login', request.url));

  const redirectUri = resolveRedirectUri(request.url);

  const shortToken = await exchangeCodeForUserToken(code, redirectUri);
  if (!shortToken.data?.access_token) {
    console.error('[meta-oauth] code exchange failed:', shortToken.error);
    return backToDashboard(request, { meta_error: 'exchange' });
  }

  // توكن طويل الأمد (٦٠ يوم) — توكنات الصفحات المبنية عليه بتفضل شغالة.
  let userToken = shortToken.data.access_token;
  const longLived = await exchangeForLongLivedUserToken(userToken);
  if (longLived.data?.access_token) {
    userToken = longLived.data.access_token;
  } else {
    console.warn('[meta-oauth] long-lived exchange failed:', longLived.error);
  }

  const { data: pages, error } = await listPages(userToken);
  if (error) {
    console.error('[meta-oauth] list pages failed:', error);
    return backToDashboard(request, { meta_error: 'pages' });
  }
  if (!pages || pages.length === 0) {
    return backToDashboard(request, { meta_error: 'no_pages' });
  }

  if (pages.length === 1) {
    const page = pages[0];
    const result = await connectPage(supabase, user.id, page);
    if (!result.ok) return backToDashboard(request, { meta_error: 'save' });
    return backToDashboard(request, {
      meta_connected: page.name,
      ...(result.subscribed ? {} : { meta_warn: 'subscribe' }),
    });
  }

  // أكتر من صفحة: بنخزّنهم مؤقتًا ونخلي صاحب البيزنس يختار.
  const response = NextResponse.redirect(new URL('/dashboard/connect', request.url));
  response.cookies.set(OAUTH_PAGES_COOKIE, encodePages(pages), cookieOptions());
  response.cookies.set(OAUTH_STATE_COOKIE, '', cookieOptions(0));
  return response;
}
