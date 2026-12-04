import Link from 'next/link';
import { Logo } from './Logo';

export function AuthShell({
  title,
  subtitle,
  children,
  alt,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  alt: { href: string; label: string; linkLabel: string };
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <Logo />
      <div className="mt-8 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <h1 className="text-2xl font-extrabold">{title}</h1>
        <p className="mt-1.5 text-sm leading-6 text-slate-500 dark:text-slate-400">
          {subtitle}
        </p>
        <div className="mt-6">{children}</div>
      </div>
      <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
        {alt.label}{' '}
        <Link
          href={alt.href}
          className="font-bold text-emerald-600 hover:underline dark:text-emerald-400"
        >
          {alt.linkLabel}
        </Link>
      </p>
    </div>
  );
}