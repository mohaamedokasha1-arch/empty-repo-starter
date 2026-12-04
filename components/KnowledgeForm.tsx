'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { saveKnowledgeAction } from '@/app/dashboard/actions';
import type { Channel } from '@/types/database';
import { AlertIcon, BookIcon, CheckCircleIcon } from './icons';

type State = { ok: boolean; message?: string };

export function KnowledgeForm({ channel }: { channel: Channel | null }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveKnowledgeAction, {
    ok: false,
  } as State);

  useEffect(() => {
    if (state.ok) router.refresh();
  }, [state.ok, router]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      <header className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          <BookIcon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-lg font-extrabold">قاعدة معرفة البيزنس</h2>
          <p className="mt-0.5 text-xs leading-6 text-slate-500 dark:text-slate-400">
            كل ما تكتب تفاصيل أكتر، كل ما الردود كانت أدق — والـ Agent
            ممنوع تألف أي حاجة بره الكلام ده.
          </p>
        </div>
      </header>

      <form action={formAction} className="mt-5 space-y-4">
        <div>
          <label htmlFor="business_info" className="mb-1.5 block text-sm font-bold">
            بيانات البيزنس
          </label>
          <textarea
            id="business_info"
            name="business_info"
            rows={9}
            defaultValue={channel?.business_info ?? ''}
            placeholder={
              'المنتجات والخدمات:\n- بيزتي كيك شوكولاتة: 250 جنيه\n- تشيز كيك: 300 جنيه\n\nالعنوان: شارع التسعين، التجمع الخامس\nمواعيد العمل: من 10 الصبح لـ 10 بالليل، كل أيام الأسبوع\n\nالشحن:\n- داخل التجمع: 30 جنيه (خلال ساعتين)\n- باقي القاهرة: 60 جنيه (نفس اليوم)\n\nأسئلة شائعة:\n- الحجز قبلها بـ 48 ساعة\n- بيتعمل تخصيص على الكيك بدون إضافي'
            }
            className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-7 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <div>
          <label htmlFor="tone_notes" className="mb-1.5 block text-sm font-bold">
            ملاحظات على نبرة الرد{' '}
            <span className="font-normal text-slate-400">(اختياري)</span>
          </label>
          <input
            id="tone_notes"
            name="tone_notes"
            defaultValue={channel?.tone_notes ?? ''}
            placeholder='مثال: "ودود وشبابي" أو "رسمي ومحترم"'
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950"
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
          {pending ? 'بنحفظ…' : 'حفظ بيانات البيزنس'}
        </button>
      </form>
    </section>
  );
}