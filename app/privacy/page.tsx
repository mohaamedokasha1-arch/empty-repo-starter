import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: 'سياسة الخصوصية | Privacy Policy',
  description:
    'سياسة خصوصية رد ذكي (RaddAI): إيه البيانات اللي بنجمعها، ليه، مين بيشوفها، وإزاي تحذفها. RaddAI privacy policy.',
};

const CONTACT_EMAIL = 'mohaamedokasha1@gmail.com';
const LAST_UPDATED = '4 December 2026';

export default function PrivacyPage() {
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
        <h1 className="text-2xl font-black sm:text-3xl">سياسة الخصوصية</h1>
        <p className="mt-2 text-xs font-semibold text-slate-400">
          آخر تحديث: {LAST_UPDATED}
        </p>

        <div className="mt-6 space-y-6 text-sm leading-8 text-slate-700 dark:text-slate-300">
          <p>
            رد ذكي (RaddAI) خدمة بترد على رسايل العملاء على Facebook Messenger و
            Instagram Direct بالنيابة عن صاحب البيزنس. الصفحة دي بتوضّح إيه
            البيانات اللي بنجمعها، ليه بنجمعها، مين بيشوفها، وإزاي تطلب حذفها.
          </p>

          <section>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              ١) البيانات اللي بنجمعها
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pe-5">
              <li>
                <strong>بيانات حساب صاحب البيزنس:</strong> البريد الإلكتروني
                المستخدم في التسجيل، ومعرّفات القنوات (Facebook Page ID،
                Instagram Business Account ID) وتوكن الوصول الخاص بالصفحة اللي
                بيتم توليده بعد موافقتك على فيسبوك.
              </li>
              <li>
                <strong>بيانات البيزنس اللي بتدخلها بنفسك:</strong> المنتجات،
                الأسعار، المواعيد، الشحن، الأسئلة الشائعة، ونبرة الرد.
              </li>
              <li>
                <strong>رسائل العملاء:</strong> نص الرسالة، معرّف المرسل اللي
                فيسبوك أو إنستجرام بيبعته (PSID/IGSID)، المنصة، ووقت الرسالة،
                ورد البوت عليها.
              </li>
            </ul>
            <p className="mt-2">
              إحنا مش بنجمع بيانات دفع، ولا أرقام بطاقات، ولا بنطلب منك كلمة سر
              فيسبوك.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              ٢) بنستخدم البيانات في إيه
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pe-5">
              <li>توليد رد مناسب على رسالة العميل بناءً على بيانات بيزنسك.</li>
              <li>عرض سجل المحادثات الأخيرة في لوحة التحكم بتاعتك.</li>
              <li>تشغيل الخدمة وحمايتها من إساءة الاستخدام والأعطال.</li>
            </ul>
            <p className="mt-2">
              إحنا مش بنبيع بياناتك ولا بيانات عملائك، ولا بنستخدمها في إعلانات.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              ٣) مين بيشوف البيانات
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pe-5">
              <li>
                <strong>إنت بس</strong> — بيانات حسابك ورسايل عملائك مربوطة
                بحسابك ومحمية بقواعد أمان على مستوى الصف (Row Level Security)،
                فمفيش حساب تاني يقدر يقراها.
              </li>
              <li>
                <strong>مقدمي الخدمة اللي بنشغّل بيهم الخدمة</strong> (بس القدر
                اللازم لتشغيلها):
                <ul className="mt-1 list-[circle] space-y-1 pe-5">
                  <li>Supabase — قاعدة البيانات والمصادقة.</li>
                  <li>Cloudflare — استضافة الموقع.</li>
                  <li>
                    Google Gemini — توليد الرد؛ بيتبعت له نص رسالة العميل وآخر
                    رسائل المحادثة وبيانات البيزنس اللي كتبتها.
                  </li>
                  <li>Meta Platforms — لتوصيل الرسائل عبر Messenger و Instagram.</li>
                </ul>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              ٤) مدة الحفظ
            </h2>
            <p className="mt-2">
              بنحفظ رسايل المحادثات وردود البوت طول ما حسابك مفتوح، عشان البوت
              يفتكر سياق المحادثة. أول ما تطلب حذف حسابك أو بياناتك بنمسحها (شوف
              قسم ٦).
            </p>
          </section>

          <section>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              ٥) الكوكيز
            </h2>
            <p className="mt-2">
              بنستخدم كوكيز ضرورية بس: كوكي تسجيل الدخول بتاع Supabase، وكوكي
              مؤقت (١٥ دقيقة) لإتمام خطوة ربط الصفحة على فيسبوك. مفيش كوكيز
              تتبع أو إعلانات.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              ٦) حقوقك
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pe-5">
              <li>تعرف إيه البيانات المخزنة عنك، وتطلب نسخة منها.</li>
              <li>تصحّح أي بيانات غلط.</li>
              <li>
                تحذف بياناتك كلها — الخطوات في صفحة{' '}
                <Link href="/data-deletion" className="font-bold text-emerald-600 underline underline-offset-4 dark:text-emerald-400">
                  حذف البيانات
                </Link>
                .
              </li>
              <li>
                تفصل التطبيق من إعدادات فيسبوك (Settings → Apps and Websites)
                في أي وقت.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              ٧) أمان البيانات
            </h2>
            <p className="mt-2">
              الاتصال بالموقع مشفّر (HTTPS)، وتوكن الصفحة بيتخزن على السيرفر
              بس ومش بيظهر في المتصفح، والوصول للبيانات محصور في صاحب الحساب.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              ٨) الأطفال
            </h2>
            <p className="mt-2">
              الخدمة موجهة للبيزنسات ومش مخصصة لمن هم أقل من ١٨ سنة، ومبنجمعش
              بيانات عن قصد من أطفال.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              ٩) تغييرات على السياسة
            </h2>
            <p className="mt-2">
              لو غيّرنا حاجة جوهرية هنحدّث تاريخ «آخر تحديث» فوق، ولو التغيير
              مؤثر هنبلّغ أصحاب الحسابات.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              ١٠) التواصل
            </h2>
            <p className="mt-2">
              أي سؤال عن الخصوصية أو طلب حذف بيانات:{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                dir="ltr"
                className="font-bold text-emerald-600 underline underline-offset-4 dark:text-emerald-400"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </section>
        </div>

        <div dir="ltr" className="mt-12 border-t border-slate-200 pt-10 text-left dark:border-slate-800">
          <h2 className="text-xl font-black">Privacy Policy (English)</h2>
          <p className="mt-1 text-xs font-semibold text-slate-400">
            Last updated: {LAST_UPDATED}
          </p>
          <div className="mt-5 space-y-4 text-sm leading-7 text-slate-700 dark:text-slate-300">
            <p>
              RaddAI is a service that replies to customers on Facebook Messenger
              and Instagram Direct on behalf of a business owner. This policy
              explains what we collect, why, who can see it, and how to delete it.
            </p>
            <p>
              <strong>What we collect.</strong> The business owner&apos;s account
              email; Meta channel identifiers (Facebook Page ID, Instagram
              Business Account ID) and the Page access token generated after the
              owner approves Facebook Login; the business information the owner
              enters (products, prices, hours, FAQs, tone notes); and customer
              messages (text, Meta sender ID, platform, timestamp) together with
              the bot&apos;s replies. We do not collect payment data or Facebook
              passwords.
            </p>
            <p>
              <strong>How we use it.</strong> To generate a reply to each customer
              message from the owner&apos;s business information, to show the
              owner their recent conversations, and to operate and secure the
              service. We do not sell data and we do not use it for advertising.
            </p>
            <p>
              <strong>Who can see it.</strong> Only the account owner (enforced by
              database row-level security). Service providers process the minimum
              needed to run the service: Supabase (database and authentication),
              Cloudflare (hosting), Google Gemini (reply generation - receives the
              customer message text, recent conversation context and the
              owner&apos;s business information), and Meta Platforms (message
              delivery).
            </p>
            <p>
              <strong>Retention.</strong> Conversation history is kept while the
              account is active so the bot can keep context, and is deleted when
              the owner requests deletion.
            </p>
            <p>
              <strong>Cookies.</strong> Only essential cookies: the Supabase login
              session cookie and a 15-minute temporary cookie used to complete the
              Facebook Page connection. No tracking or advertising cookies.
            </p>
            <p>
              <strong>Your rights.</strong> You can ask what data we hold, get a
              copy, correct it, or delete it. Deletion instructions are on our{' '}
              <Link href="/data-deletion" className="font-bold underline underline-offset-4">
                data deletion page
              </Link>
              . You can also remove the app from your Facebook settings (Settings
              → Apps and Websites) at any time.
            </p>
            <p>
              <strong>Security.</strong> All traffic uses HTTPS. Page access tokens
              are stored server-side only and are never exposed to the browser.
            </p>
            <p>
              <strong>Children.</strong> The service is intended for businesses and
              is not directed to anyone under 18.
            </p>
            <p>
              <strong>Changes.</strong> We update the date above when this policy
              changes, and notify account holders about material changes.
            </p>
            <p>
              <strong>Contact.</strong>{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold underline underline-offset-4">
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
