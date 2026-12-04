'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { OAUTH_PAGES_COOKIE, connectPage, decodePages } from '@/lib/meta-connect';

/** بيربط الصفحة اللي صاحب البيزنس اختارها من صفحة الاختيار. */
export async function connectChosenPageAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const cookieStore = await cookies();
  const pages = decodePages(cookieStore.get(OAUTH_PAGES_COOKIE)?.value);
  const pageId = String(formData.get('page_id') ?? '');
  const page = pages.find((p) => p.id === pageId);

  if (!page) redirect('/dashboard?meta_error=expired');

  const result = await connectPage(supabase, user.id, page);
  cookieStore.delete(OAUTH_PAGES_COOKIE);

  if (!result.ok) redirect('/dashboard?meta_error=save');

  const params = new URLSearchParams({ meta_connected: page.name });
  if (!result.subscribed) params.set('meta_warn', 'subscribe');
  redirect(`/dashboard?${params.toString()}`);
}
