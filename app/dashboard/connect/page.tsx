import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { hasSupabaseConfig } from '@/lib/supabase/env';
import { OAUTH_PAGES_COOKIE, decodePages } from '@/lib/meta-connect';
import { Logo } from '@/components/Logo';
import { FacebookIcon, InstagramIcon } from '@/components/icons';
import { connectChosenPageAction } from './actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'اختر الصفحة' };

export default async function ConnectPagePage() {
  if (!hasSupabaseConfig()) redirect('/login');

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const cookieStore = await cookies();
  const pages = decodePages(cookieStore.get(OAUTH_PAGES_COOKIE)?.value);

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-slate-50/85 dark:border-slate-800 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Logo href="/dashboard" size="sm" />
          <Link
            href="/dashboard"
            className="text-sm font-bold text-slate-500 hover:text-emerald-600 dark:text-slate-400"
          >
            رجوع للوحة التحكم
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-xl font-extrabold">اختار الصفحة اللي تحب تربطها</h1>
          <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
            حسابك فيه أكتر من صفحة. اختار صفحة واحدة دلوقتي — وتقدر تربط صفحة
            تانية بعدين بنفس الزرار.
          </p>

          {pages.length === 0 ? (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
              مفيش صفحات محفوظة. جرّب تدوس «ربط صفحة فيسبوك» تاني من لوحة التحكم.
              <div className="mt-3">
                <Link
                  href="/api/meta/oauth/start"
                  className="font-extrabold underline underline-offset-4"
                >
                  ربط صفحة فيسبوك
                </Link>
              </div>
            </div>
          ) : (
            <form action={connectChosenPageAction} className="mt-6 space-y-3">
              {pages.map((page) => (
                <label
                  key={page.id}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-emerald-500/40"
                >
                  <input
                    type="radio"
                    name="page_id"
                    value={page.id}
                    required
                    className="h-4 w-4 accent-emerald-600"
                  />
                  <span className="flex flex-col">
                    <span className="flex items-center gap-2 text-sm font-extrabold">
                      <FacebookIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      {page.name}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                      <InstagramIcon className="h-3.5 w-3.5" />
                      {page.instagram_username
                        ? `إنستجرام: @${page.instagram_username}`
                        : 'مفيش حساب إنستجرام مرتبط بالصفحة'}
                    </span>
                  </span>
                </label>
              ))}

              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-500"
              >
                اربط الصفحة دي
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
