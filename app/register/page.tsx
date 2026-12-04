'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { createClient } from '@/lib/supabase/client';
import { AuthShell } from '@/components/AuthShell';
import { SetupNotice } from '@/components/SetupNotice';
import { AlertIcon, CheckCircleIcon } from '@/components/icons';

const supabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

function RegisterForm() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();

    if (password.length < 6) {
      setError('كلمة المرور لازم تكون 6 أحرف على الأقل.');
      return;
    }

    setLoading(true);
    setError(null);
    setInfo(null);

    const supabase = createClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (signUpError) {
      setError(
        signUpError.message.includes('already registered')
          ? 'الإيميل ده مسجّل قبل كده، سجّل دخول بدل كده.'
          : signUpError.message,
      );
      setLoading(false);
      return;
    }

    if (data.session) {
      // Email confirmation is disabled → straight to the dashboard.
      router.push('/dashboard');
      router.refresh();
      return;
    }

    setInfo('تم إنشاء الحساب 🎉 بعتنالك لينك تأكيد على إيميلك، أكّد وبعدها سجّل دخول.');
    setLoading(false);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-bold">
          الإيميل
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          dir="ltr"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-bold">
          كلمة المرور
        </label>
        <input
          id="password"
          type="password"
          required
          autoComplete="new-password"
          dir="ltr"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="6 أحرف على الأقل"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950"
        />
      </div>

      {error && (
        <p className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </p>
      )}
      {info && (
        <p className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
          {info}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'ثانية واحدة…' : 'إنشاء الحساب'}
      </button>
    </form>
  );
}

export default function RegisterPage() {
  if (!supabaseConfigured) {
    return (
      <div className="min-h-screen">
        <SetupNotice />
        <p className="mt-4 text-center text-sm text-slate-500">
          <Link href="/" className="hover:underline">
            ← الرجوع للرئيسية
          </Link>
        </p>
      </div>
    );
  }

  return (
    <AuthShell
      title="أنشئ حسابك ✨"
      subtitle="دقائق معدودة وتخلّي رد ذكي يرد على عملائك بدالتك."
      alt={{
        href: '/login',
        label: 'عندك حساب بالفعل؟',
        linkLabel: 'سجّل دخول',
      }}
    >
      <RegisterForm />
    </AuthShell>
  );
}