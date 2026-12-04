import Link from 'next/link';
import type { Channel } from '@/types/database';
import { AlertIcon, CheckCircleIcon, FacebookIcon, InstagramIcon } from './icons';

const ERROR_MESSAGES: Record<string, string> = {
  config: 'الربط بضغطة واحدة لسه مش متفعّل على السيرفر (محتاج META_APP_ID و META_APP_SECRET).',
  denied: 'ألغيت الموافقة على فيسبوك، فمفيش حاجة اتغيرت.',
  state: 'انتهت صلاحية الجلسة. جرّب تدوس «ربط صفحة فيسبوك» تاني.',
  code: 'فيسبوك مرجّعش كود التفويض. جرّب تاني.',
  exchange: 'فيسبوك رفض التفويض. جرّب تاني بعد شوية.',
  pages: 'مقدرناش نجيب صفحاتك من فيسبوك. جرّب تاني.',
  no_pages: 'مفيش صفحة على حسابك إنت أدمن فيها. اعمل صفحة أو اطلب من الأدمن يضيفك.',
  save: 'حصلت مشكلة وإحنا بنحفظ بيانات الصفحة. جرّب تاني.',
  expired: 'انتهت مهلة اختيار الصفحة. ابدأ الربط من الأول.',
};

export function MetaConnectCard({
  channel,
  oauthReady,
  connected,
  error,
  warning,
}: {
  channel: Channel | null;
  oauthReady: boolean;
  connected?: string;
  error?: string;
  warning?: string;
}) {
  const isConnected = Boolean(channel?.facebook_page_id);

  return (
    <section className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm sm:p-6 dark:border-blue-500/30 dark:bg-slate-900">
      <header className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
          <FacebookIcon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-lg font-extrabold">ربط الصفحة بضغطة واحدة</h2>
          <p className="mt-0.5 text-xs leading-6 text-slate-500 dark:text-slate-400">
            دوس الزرار، وافق على فيسبوك، وRaddAI هيسحب Page ID والتوكن وحساب
            الإنستجرام المرتبط بالصفحة لوحده — مش محتاج تنسخ أي حاجة.
          </p>
        </div>
      </header>

      {connected && (
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            تم ربط صفحة «{connected}» ✅ البوت اتفعّل عليها.
            {warning === 'subscribe' && (
              <span className="mt-1 block text-[11px] text-amber-700 dark:text-amber-300">
                ملاحظة: اشتراك الـ webhook في الصفحة محتاج مراجعة من لوحة Meta —
                البوت ممكن ميردش لحد ما يتظبط.
              </span>
            )}
          </span>
        </p>
      )}

      {error && (
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          {ERROR_MESSAGES[error] ?? 'حصلت مشكلة غير متوقعة. جرّب تاني.'}
        </p>
      )}

      {isConnected ? (
        <div className="mt-4 space-y-3">
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
              <dt className="text-[11px] font-bold text-slate-400">Page ID</dt>
              <dd dir="ltr" className="mt-0.5 truncate font-mono text-xs">
                {channel?.facebook_page_id}
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
              <dt className="flex items-center gap-1 text-[11px] font-bold text-slate-400">
                <InstagramIcon className="h-3 w-3" /> Instagram Account ID
              </dt>
              <dd dir="ltr" className="mt-0.5 truncate font-mono text-xs">
                {channel?.instagram_account_id ?? '—'}
              </dd>
            </div>
          </dl>
          <Link
            href="/api/meta/oauth/start"
            className="flex w-full items-center justify-center rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-extrabold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            ربط صفحة تانية / تحديث الربط
          </Link>
        </div>
      ) : oauthReady ? (
        <Link
          href="/api/meta/oauth/start"
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1877F2] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-blue-600/25 transition hover:bg-[#0f65d8]"
        >
          <FacebookIcon className="h-4 w-4" />
          ربط صفحة فيسبوك
        </Link>
      ) : (
        <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-6 text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
          الربط بضغطة واحدة هيتفعّل أول ما يتحط META_APP_ID و META_APP_SECRET في
          إعدادات السيرفر. لحد ساعتها استخدم الحقول تحت.
        </p>
      )}
    </section>
  );
}
