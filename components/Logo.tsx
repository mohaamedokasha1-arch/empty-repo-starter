import Link from 'next/link';
import { BoltIcon } from './icons';

export function Logo({
  href = '/',
  size = 'md',
}: {
  href?: string;
  size?: 'sm' | 'md';
}) {
  const box = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const icon = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const title = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <Link href={href} className="flex items-center gap-2.5">
      <span
        className={`grid ${box} place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25`}
      >
        <BoltIcon className={icon} />
      </span>
      <span className="flex flex-col leading-none">
        <span className={`${title} font-extrabold`}>رد ذكي</span>
        <span className="mt-1 text-[10px] font-bold tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
          RADD·AI
        </span>
      </span>
    </Link>
  );
}