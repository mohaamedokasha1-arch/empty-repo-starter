import Link from 'next/link';

const LINKS = [
  { href: '/privacy', label: 'سياسة الخصوصية' },
  { href: '/data-deletion', label: 'حذف البيانات' },
  { href: '/login', label: 'دخول' },
  { href: '/register', label: 'ابدأ مجاناً' },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
      <div className="mx-auto max-w-6xl px-4">
        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-semibold transition hover:text-emerald-600 dark:hover:text-emerald-400"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="mt-4 text-xs">صُنع بحب لبيزنسات مصر الصغيرة 💚 — RaddAI MVP</p>
        <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
          رد ذكي (RaddAI) — رد آلي على رسايل فيسبوك وإنستجرام بالعامية المصرية.
        </p>
      </div>
    </footer>
  );
}
