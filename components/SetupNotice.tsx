/**
 * Shown instead of the dashboard/auth screens when Supabase env vars are
 * missing — keeps the app usable (and the preview clean) before setup.
 */
export function SetupNotice() {
  return (
    <div className="mx-auto mt-16 max-w-lg rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
      <h2 className="text-lg font-extrabold">الإعداد ناقص ⚙️</h2>
      <p className="mt-2 text-sm leading-7">
        متغيرات بيئة Supabase مش مظبوطة. انسخ{' '}
        <code dir="ltr" className="rounded bg-amber-200/60 px-1.5 py-0.5 font-mono text-xs dark:bg-amber-500/20">
          .env.local.example
        </code>{' '}
        إلى <code dir="ltr" className="rounded bg-amber-200/60 px-1.5 py-0.5 font-mono text-xs dark:bg-amber-500/20">.env.local</code> واملأ القيم، أو ضيفها في
        متغيرات البيئة على Cloudflare Workers، وبعدها أعد تشغيل التطبيق.
      </p>
      <p className="mt-3 text-sm leading-7">
        التعليمات الكاملة خطوة بخطوة موجودة في ملف{' '}
        <code dir="ltr" className="rounded bg-amber-200/60 px-1.5 py-0.5 font-mono text-xs dark:bg-amber-500/20">
          DEPLOYMENT.md
        </code>
      </p>
    </div>
  );
}