import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { createClient } from '@/lib/supabase/server';
import { hasSupabaseConfig } from '@/lib/supabase/env';
import {
  buildLoginUrl,
  hasMetaOAuthConfig,
  resolveRedirectUri,
} from '@/lib/meta-oauth';
import { OAUTH_STATE_COOKIE, cookieOptions } from '@/lib/meta-connect';

export const dynamic = 'force-dynamic';

/**
 * GET /api/meta/oauth/start
 * بيودّي صاحب البيزنس لصفحة موافقة فيسبوك (Facebook Login for Business).
 */
export async function GET(request: Request) {
  const dashboard = new URL('/dashboard', request.url);

  if (!hasMetaOAuthConfig()) {
    dashboard.searchParams.set('meta_error', 'config');
    return NextResponse.redirect(dashboard);
  }
  if (!hasSupabaseConfig()) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL('/login', request.url));

  const state = randomBytes(16).toString('hex');
  const redirectUri = resolveRedirectUri(request.url);

  const response = NextResponse.redirect(buildLoginUrl(redirectUri, state));
  response.cookies.set(OAUTH_STATE_COOKIE, state, cookieOptions());
  return response;
}
