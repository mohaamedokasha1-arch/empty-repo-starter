'use client';

import { useRouter } from 'next/navigation';
import type { Message, Platform } from '@/types/database';
import {
  ChatIcon,
  FacebookIcon,
  InstagramIcon,
  RefreshIcon,
} from './icons';

const timeFormatter = new Intl.DateTimeFormat('ar-EG', {
  dateStyle: 'short',
  timeStyle: 'short',
});

/**
 * Recent Conversations Log — the latest incoming customer messages and AI
 * replies from Facebook Messenger & Instagram, tagged with the platform.
 */
export function ConversationsLog({ messages }: { messages: Message[] }) {
  const router = useRouter();

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <header className="flex items-center justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <ChatIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold">أحدث المحادثات</h2>
            <p className="text-[11px] text-slate-400">
              آخر {messages.length} رسالة من فيسبوك وإنستجرام
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => router.refresh()}
          title="تحديث"
          className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800"
        >
          <RefreshIcon className="h-4 w-4" />
        </button>
      </header>

      {messages.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-3xl">💬</p>
          <p className="mt-3 text-sm font-bold">لسه مفيش محادثات</p>
          <p className="mt-1 text-xs leading-6 text-slate-400">
            أول ما عميل يبعتلك رسالة على فيسبوك أو إنستجرام والبوت شغّال،
            المحادثات هتظهر هنا.
          </p>
        </div>
      ) : (
        <ul className="scrollbar-thin max-h-[26rem] divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
          {messages.map((m) => (
            <li key={m.id} className="flex items-start gap-3 p-4">
              <PlatformIcon platform={m.platform} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                  <span
                    className={`font-extrabold ${
                      m.role === 'customer'
                        ? 'text-slate-700 dark:text-slate-200'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {m.role === 'customer' ? 'العميل' : 'رد ذكي 🤖'}
                  </span>
                  <span>·</span>
                  <span dir="ltr">{timeFormatter.format(new Date(m.created_at))}</span>
                </div>
                <p className="mt-1 break-words text-sm leading-7">{m.content}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PlatformIcon({ platform }: { platform: Platform }) {
  if (platform === 'facebook') {
    return (
      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
        <FacebookIcon className="h-4 w-4" />
      </span>
    );
  }
  if (platform === 'instagram') {
    return (
      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-fuchsia-100 to-orange-100 text-pink-600 dark:from-fuchsia-500/15 dark:to-orange-500/15 dark:text-pink-400">
        <InstagramIcon className="h-4 w-4" />
      </span>
    );
  }
  return (
    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
      <ChatIcon className="h-4 w-4" />
    </span>
  );
}