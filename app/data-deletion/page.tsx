import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: 'حذف البيانات | Data Deletion',
  description:
    'إزاي تطلب حذف بياناتك من رد ذكي (RaddAI) — خطوات واضحة ومدة التنفيذ. RaddAI data deletion instructions.',
};

const CONTACT_EMAIL = 'mohaamedokasha1@gmail.com';

export default function DataDeletionPage() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-slate-50/85 dark:border-slate-800 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Logo href="/" size="sm" />
          <Link
            href="/"
            className="text-sm font-bold text-slate-500 hover:text-emerald-600 dark:text-slate-400"
          >
            الرئيسية
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-2xl font-black sm:text-3xl">حذف بياناتك</h1>
        <p className="mt-3 text-sm leading-8 text-slate-700 dark:text-slate-300">
          تقدر تمسح كل بياناتك من رد ذكي (RaddAI) في أي وقت. الحذف بيشمل بيانات
          حسابك، وربط الصفحة، وبيانات البيزنس، وسجل المحادثات كله.
        </p>

        <div className="mt-6 space-y-6 text-sm leading-8 text-slate-700 dark:text-slate-300">
          <section>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              الخطوات
            </h2>
            <ol className="mt-2 list-decimal space-y-2 pe-5">
              <li>
                من لوحة التحكم: احذف بيانات البيزنس وافصل الصفحة (أو سجّل خروج).
              </li>
              <li>
                ابعت إيميل من البريد المسجل عندنا على{' '}
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=RaddAI%20data%20deletion%20request`}
                  dir="ltr"
                  className="font-bold text-emerald-600 underline underline-offset-4 dark:text-emerald-400"
                >
                  {CONTACT_EMAIL}
                </a>{' '}
                بعنوان <span dir="ltr">“RaddAI data deletion request”</span>،
                واكتب فيه البريد اللي سجلت بيه واسم الصفحة.
              </li>
              <li>
                لو حابب، افصل التطبيق من فيسبوك: Settings → Apps and Websites →
                RaddAI → Remove. الخطوة دي بتوقف وصول التطبيق لصفحتك، لكن لوحدها
                مش بتمسح البيانات المخزنة — لازم تبعت طلب الحذف كمان.
              </li>
            </ol>
          </section>

          <section>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              بنعمل إيه بعد الطلب
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pe-5">
              <li>بنأكد استلام الطلب على نفس الإيميل خلال ٤٨ ساعة.</li>
              <li>
                بنمسح البيانات المرتبطة بحسابك (بما فيها رسايل المحادثات المخزنة
                عندنا) خلال ٣٠ يوم من الطلب.
              </li>
              <li>
                بنبعتلك تأكيد لما الحذف يخلص. ممكن نحتفظ بسجل ضئيل (زي تاريخ
                الطلب نفسه) لو القانون بيلزمنا.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              بيانات عند مقدمي الخدمة
            </h2>
            <p className="mt-2">
              بعض البيانات بتتخزن عند مقدمي الخدمة اللي بنشغّل بيهم الخدمة
              (Supabase للتخزين، Cloudflare للاستضافة، Google Gemini لتوليد
              الردود). لما بنحذف حسابك بنمسح نسخنا منها، وممكن تفضل نسخ احتياطية
              لفترة قصيرة لحد ما تتدوّر. تفاصيل أكتر في{' '}
              <Link
                href="/privacy"
                className="font-bold text-emerald-600 underline underline-offset-4 dark:text-emerald-400"
              >
                سياسة الخصوصية
              </Link>
              .
            </p>
          </section>
        </div>

        <div dir="ltr" className="mt-12 border-t border-slate-200 pt-10 text-left dark:border-slate-800">
          <h2 className="text-xl font-black">Data Deletion Instructions (English)</h2>
          <div className="mt-5 space-y-4 text-sm leading-7 text-slate-700 dark:text-slate-300">
            <p>
              You can have all of your RaddAI data deleted at any time. Deletion
              covers your account record, your Page connection, your business
              information and the stored conversation history.
            </p>
            <ol className="list-decimal space-y-2 ps-5">
              <li>
                From the dashboard, clear your business information and disconnect
                the Page (or simply log out).
              </li>
              <li>
                Email{' '}
                <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold underline underline-offset-4">
                  {CONTACT_EMAIL}
                </a>{' '}
                with the subject “RaddAI data deletion request”, from the address
                you signed up with, and include your Page name.
              </li>
              <li>
                Optionally remove the app from Facebook: Settings → Apps and
                Websites → RaddAI → Remove. Removing the app stops its access to
                your Page but does not by itself delete stored data - send the
                deletion request as well.
              </li>
            </ol>
            <p>
              We confirm receipt within 48 hours and delete the data associated
              with your account, including stored customer messages, within 30
              days. We email you when it is done. A minimal record (such as the
              request date) may be retained where the law requires it.
            </p>
            <p>
              Some data is processed by our service providers (Supabase for
              storage, Cloudflare for hosting, Google Gemini for reply
              generation). Deleting your account removes our copies; provider
              backups may persist briefly until they rotate.
            </p>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
