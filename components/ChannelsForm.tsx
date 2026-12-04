'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { saveChannelsAction } from '@/app/dashboard/actions';
import type { Channel } from '@/types/database';
import {
  AlertIcon,
  CheckCircleIcon,
  FacebookIcon,
  InstagramIcon,
  SettingsIcon,
} from './icons';

type State = { ok: boolean; message?: string };

export function ChannelsForm({ channel }: { channel: Channel | null }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveChannelsAction, {
    ok: false,
  } as State);

  useEffect(() => {
    if (state.ok) router.refresh();
  }, [state.ok, router]);

  const hasToken = Boolean(channel?.page_access_token);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      <header className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          <SettingsIcon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-lg font-extrabold">إعدادات القنوات</h2>
          <p className="mt-0.5 text-xs leading-6 text-slate-500 dark:text-slate-400">
            اربط Facebook Page و Instagram Business Account بحسابك — التوكن واحد
            بيخدم المنصتين.
          </p>
        </div>
      </header>

      <form action={formAction} className="mt-5 space-y-4">
        {/* Facebook Page ID */}
        <div>
          <label
            htmlFor="facebook_page_id"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-bold"
          >
            <FacebookIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Facebook Page ID
            <span className="font-normal text-slate-400">(اختياري)</span>
          </label>
          <input
            id="facebook_page_id"
            name="facebook_page_id"
            dir="ltr"
            defaultValue={channel?.facebook_page_id ?? ''}
            placeholder="مثال: 1029384756"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        {/* Instagram Business Account ID */}
        <div>
          <label
            htmlFor="instagram_account_id"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-bold"
          >
            <InstagramIcon className="h-4 w-4 text-pink-600 dark:text-pink-400" />
            Instagram Business Account ID
            <span className="font-normal text-slate-400">(اختياري)</span>
          </label>
          <input
            id="instagram_account_id"
            name="instagram_account_id"
            dir="ltr"
            defaultValue={channel?.instagram_account_id ?? ''}
            placeholder="مثال: 17841400000000000"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        {/* Page Access Token */}
        <div>
          <label htmlFor="page_access_token" className="mb-1.5 block text-sm font-bold">
            Meta Page Access Token
          </label>
          <input
            id="page_access_token"
            name="page_access_token"
            type="password"
            dir="ltr"
            autoComplete="off"
            defaultValue=""
            placeholder={
              hasToken
                ? '•••••••• (محفوظ حالياً — سيبه فاضي لو مش عايز تغيّره)'
                : 'EAAxxxxxxxxxxxxxxxx'
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950"
          />
          <p className="mt-1.5 text-[11px] leading-5 text-slate-400">
            بيتعمل من Meta for Developers وصلاحيات pages_messaging و
            instagram_manage_messages — وبيتخزن بشكل آمن (مقروء فقط من صاحب الحساب).
          </p>
        </div>

        {/* Bot toggles */}
        <div className="grid gap-3 sm:grid-cols-2">
          <ToggleSwitch
            name="fb_bot_enabled"
            defaultChecked={channel?.fb_bot_enabled ?? false}
            icon={<FacebookIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />}
            label="بوت فيسبوك"
            hint="الماسنجر"
          />
          <ToggleSwitch
            name="ig_bot_enabled"
            defaultChecked={channel?.ig_bot_enabled ?? false}
            icon={<InstagramIcon className="h-4 w-4 text-pink-600 dark:text-pink-400" />}
            label="بوت إنستجرام"
            hint="الدايركت"
          />
        </div>

        {state.message && (
          <p
            className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${
              state.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                : 'border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300'
            }`}
          >
            {state.ok ? (
              <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? 'بنحفظ…' : 'حفظ إعدادات القنوات'}
        </button>
      </form>
    </section>
  );
}

function ToggleSwitch({
  name,
  defaultChecked,
  icon,
  label,
  hint,
}: {
  name: string;
  defaultChecked: boolean;
  icon: React.ReactNode;
  label: string;
  hint: string;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 transition hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-emerald-500/40">
      <span className="flex items-center gap-2">
        {icon}
        <span className="flex flex-col leading-tight">
          <span className="text-sm font-extrabold">{label}</span>
          <span className="text-[11px] text-slate-400">{hint}</span>
        </span>
      </span>
      <span className="relative inline-flex shrink-0">
        <input
          type="checkbox"
          name={name}
          defaultChecked={defaultChecked}
          className="peer sr-only"
        />
        <span className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-emerald-500 dark:bg-slate-700" />
        {/* RTL: knob starts on the right, slides left when checked */}
        <span className="absolute start-1 top-1 h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:-translate-x-5" />
      </span>
    </label>
  );
}