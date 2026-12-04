import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { hasSupabaseConfig } from '@/lib/supabase/env';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  BeakerIcon,
  BookIcon,
  ChatIcon,
  FacebookIcon,
  InstagramIcon,
} from '@/components/icons';

export const dynamic = 'force-dynamic';

const FEATURES = [
  {
    icon: ChatIcon,
    title: 'ردود زي موظف حقيقي',
    text: 'عامية مصرية طبيعية جداً — "أهلاً بيك يا فندم" و"تحت أمرك" — مع مؤشر "بيكتب…" وتوقيت رد إنساني، ومن غير ما يقول إنك بوت إطلاقاً.',
  },
  {
    icon: FacebookIcon,
    title: 'فيسبوك + إنستجرام في مكان واحد',
    text: 'نفس الـ Agent بيرد على Messenger و Instagram DMs من webhook موحّد ولوحة تحكم واحدة، ومفتاح تشغيل منفصل لكل منصة.',
  },
  {
    icon: BookIcon,
    title: 'فاهم بيزنسك بالظبط',
    text: 'Add أسعارك وخدماتك ومواعيدك والأسئلة الشائعة، ولو سألوه حاجة مش موجودة في بياناته مبيألفش — بيقول "هرجعلك من الإدارة".',
  },
  {
    icon: BeakerIcon,
    title: 'جرّب قبل ما تشغّل',
    text: 'شات تجريبي جوه الداشبورد تقدر تتخيل فيه إنك عميل وتجرّب الردود قبل ما تفعل البوت على صفحتك.',
  },
];

const STEPS = [
  { n: '١', title: 'اربط قنواتك', text: 'ضيف Facebook Page ID و Instagram Account ID مع الـ Page Access Token.' },
  { n: '٢', title: 'Add بيانات البيزنس', text: 'اكتب منتجاتك وأسعارك ومواعيدك وشحنك، وحدد نبرة الرد اللي تحبها.' },
  { n: '٣', title: 'جرّب وفعّل', text: 'اختبر الـ Agent في الشات التجريبي، وبعدين شغّل البوت بضغطة واحدة.' },
];

export default async function HomePage() {
  // Already logged in? Go straight to the dashboard.
  let isLoggedIn = false;
  if (hasSupabaseConfig()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isLoggedIn = Boolean(user);
    } catch {
      // Supabase unreachable — render the landing page anyway.
    }
  }
  if (isLoggedIn) redirect('/dashboard');

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-slate-50/80 backdrop-blur dark:border-slate-800/70 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Logo />
          <nav className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/login"
              className="hidden h-9 items-center rounded-xl px-3.5 text-sm font-bold text-slate-600 transition hover:bg-slate-200/60 sm:flex dark:text-slate-300 dark:hover:bg-slate-800/60"
            >
              دخول
            </Link>
            <Link
              href="/register"
              className="flex h-9 items-center rounded-xl bg-emerald-600 px-4 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-500"
            >
              ابدأ مجاناً
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 text-center sm:pt-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/60 bg-emerald-50 px-4 py-1.5 text-xs font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            <FacebookIcon className="h-3.5 w-3.5" />
            فيسبوك + إنستجرام
            <span className="text-slate-300 dark:text-slate-600">|</span>
            بالعامية المصرية 🇪🇬
          </span>

          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-black leading-[1.25] sm:text-5xl sm:leading-[1.25]">
            عميلك بيسأل وإنت مشغول؟{' '}
            <span className="bg-gradient-to-l from-emerald-500 to-teal-400 bg-clip-text text-transparent">
              رد ذكي
            </span>{' '}
            يرد عليه فوراً
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg dark:text-slate-300">
            موظف خدمة عملاء ذكي بيرد على رسايل Messenger و Instagram DMs بأسلوب
            بشري 100%، بيعرف عن بيزنسك بالظبط، ومش بيقول للعميل إنك بوت — في أي وقت،
            من غير ما ترفع الموبايل من إيدك.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/register"
              className="rounded-xl bg-emerald-600 px-7 py-3 text-sm font-extrabold text-white shadow-xl shadow-emerald-600/30 transition hover:bg-emerald-500"
            >
              يلا نبدأ مجاناً 🚀
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-slate-300 bg-white px-7 py-3 text-sm font-extrabold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              عندي حساب، دخول
            </Link>
          </div>

          <div className="mx-auto mt-12 flex max-w-md items-center justify-center gap-6 text-xs font-semibold text-slate-400 dark:text-slate-500">
            <span className="flex items-center gap-1.5">
              <InstagramIcon className="h-4 w-4" /> Instagram DMs
            </span>
            <span className="flex items-center gap-1.5">
              <FacebookIcon className="h-4 w-4" /> Messenger
            </span>
            <span>⚡ Gemini 2.5 Flash</span>
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-2xl font-black sm:text-3xl">
              كل اللي بيزنسك محتاجه في رد واحد
            </h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {FEATURES.map((f) => (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-emerald-500/40"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/20">
                    <f.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-extrabold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                    {f.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Steps */}
        <section className="py-16">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-2xl font-black sm:text-3xl">
              شغّال في ٣ خطوات
            </h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-3">
              {STEPS.map((s) => (
                <div
                  key={s.n}
                  className="rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900"
                >
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-100 text-xl font-black text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    {s.n}
                  </span>
                  <h3 className="mt-4 font-extrabold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                    {s.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
        صُنع بحب لبيزنسات مصر الصغيرة 💚 — RaddAI MVP
      </footer>
    </div>
  );
}