import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { hasSupabaseConfig } from '@/lib/supabase/env';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LogoutButton } from '@/components/LogoutButton';
import { SetupNotice } from '@/components/SetupNotice';
import { ChannelsForm } from '@/components/ChannelsForm';
import { KnowledgeForm } from '@/components/KnowledgeForm';
import { TestChat } from '@/components/TestChat';
import { ConversationsLog } from '@/components/ConversationsLog';
import type { Channel, Message } from '@/types/database';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'لوحة التحكم' };

export default async function DashboardPage() {
  if (!hasSupabaseConfig()) {
    return (
      <div className="min-h-screen">
        <DashboardHeader email={null} />
        <SetupNotice />
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [{ data: channel }, { data: recentMessages }] = await Promise.all([
    supabase.from('channels').select('*').eq('user_id', user.id).maybeSingle(),
    supabase
      .from('messages')
      .select('*')
      .eq('user_id', user.id)
      .in('platform', ['facebook', 'instagram'])
      .order('created_at', { ascending: false })
      .limit(30),
  ]);

  const typedChannel = (channel as Channel | null) ?? null;

  return (
    <div className="min-h-screen">
      <DashboardHeader email={user.email ?? null} />

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-2">
        {/* Right column (start side in RTL): configuration */}
        <div className="space-y-6">
          <ChannelsForm channel={typedChannel} />
          <KnowledgeForm channel={typedChannel} />
        </div>

        {/* Left column (end side in RTL): test agent */}
        <TestChat hasKnowledge={Boolean(typedChannel?.business_info?.trim())} />

        {/* Full width: recent conversations */}
        <div className="lg:col-span-2">
          <ConversationsLog messages={(recentMessages as Message[]) ?? []} />
        </div>
      </main>
    </div>
  );
}

function DashboardHeader({ email }: { email: string | null }) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-slate-50/85 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Logo href="/dashboard" size="sm" />
        <div className="flex items-center gap-2">
          {email && (
            <span
              dir="ltr"
              className="hidden max-w-[13rem] truncate text-xs font-semibold text-slate-500 md:block dark:text-slate-400"
            >
              {email}
            </span>
          )}
          <ThemeToggle />
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}