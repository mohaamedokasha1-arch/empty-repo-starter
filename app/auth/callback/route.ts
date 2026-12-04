import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * Email-confirmation callback (Supabase PKCE flow).
 * Exchanges the `code` for a session, then lands the user on the dashboard.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');

  if (code) {
    try {
      const supabase = await createClient();
      await supabase.auth.exchangeCodeForSession(code);
    } catch (err) {
      console.error('[auth] Code exchange failed:', err);
    }
  }

  return NextResponse.redirect(`${origin}/dashboard`);
}