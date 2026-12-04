-- ============================================================================
-- RaddAI (رد ذكي) — Supabase Schema
-- ----------------------------------------------------------------------------
-- Run this in: Supabase Dashboard → SQL Editor → New query → Run.
-- Creates the `channels` and `messages` tables with Row Level Security.
-- The Meta webhook uses the service-role key and therefore bypasses RLS.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1) channels — one configuration row per business owner
-- ----------------------------------------------------------------------------
create table if not exists public.channels (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null unique references auth.users (id) on delete cascade,

  -- Meta identifiers (at least one should be filled from the dashboard)
  facebook_page_id     text unique,
  instagram_account_id text unique,

  -- One Page Access Token serves both Messenger and Instagram (server-side only)
  page_access_token    text not null default '',

  -- Per-platform bot toggles
  fb_bot_enabled       boolean not null default false,
  ig_bot_enabled       boolean not null default false,

  -- Business Knowledge Base
  business_info        text,
  tone_notes           text,

  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

comment on table public.channels is
  'Per-owner Meta channel configuration + business knowledge base.';

-- ----------------------------------------------------------------------------
-- 2) messages — full conversation log (customer + AI replies)
--    platform: 'facebook' | 'instagram' | 'test' (in-dashboard test chat)
--    role:     'customer' | 'agent'
-- ----------------------------------------------------------------------------
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  channel_id  uuid references public.channels (id) on delete set null,

  platform    text not null check (platform in ('facebook', 'instagram', 'test')),
  role        text not null check (role in ('customer', 'agent')),

  -- PSID (Messenger) or IGSID (Instagram) of the customer;
  -- 'dashboard-test' for the in-dashboard test chat.
  sender_id   text not null,
  sender_name text,

  content     text not null,

  -- Meta message id (`mid`) — used to ignore webhook redeliveries.
  external_id text,

  created_at  timestamptz not null default now()
);

comment on table public.messages is
  'Conversation memory + recent-conversations log for the dashboard.';

-- Fast "conversation memory" lookup: last N messages per sender + platform.
create index if not exists messages_conversation_idx
  on public.messages (user_id, sender_id, platform, created_at desc);

-- Fast "recent conversations" list for the dashboard.
create index if not exists messages_recent_idx
  on public.messages (user_id, created_at desc);

-- Dedupe webhook redeliveries by Meta message id.
create index if not exists messages_external_idx
  on public.messages (external_id)
  where external_id is not null;

-- ----------------------------------------------------------------------------
-- 3) Keep `updated_at` fresh on channels
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists channels_set_updated_at on public.channels;
create trigger channels_set_updated_at
  before update on public.channels
  for each row
  execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4) Row Level Security
--    Owners can only see/manage their own rows.
--    The webhook (service-role key) bypasses RLS on the server.
-- ----------------------------------------------------------------------------
alter table public.channels enable row level security;
alter table public.messages enable row level security;

-- channels
drop policy if exists "channels_owner_select" on public.channels;
create policy "channels_owner_select" on public.channels
  for select using (auth.uid() = user_id);

drop policy if exists "channels_owner_insert" on public.channels;
create policy "channels_owner_insert" on public.channels
  for insert with check (auth.uid() = user_id);

drop policy if exists "channels_owner_update" on public.channels;
create policy "channels_owner_update" on public.channels
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "channels_owner_delete" on public.channels;
create policy "channels_owner_delete" on public.channels
  for delete using (auth.uid() = user_id);

-- messages
drop policy if exists "messages_owner_select" on public.messages;
create policy "messages_owner_select" on public.messages
  for select using (auth.uid() = user_id);

drop policy if exists "messages_owner_insert" on public.messages;
create policy "messages_owner_insert" on public.messages
  for insert with check (auth.uid() = user_id);

drop policy if exists "messages_owner_update" on public.messages;
create policy "messages_owner_update" on public.messages
  for update using (auth.uid() = user_id);

drop policy if exists "messages_owner_delete" on public.messages;
create policy "messages_owner_delete" on public.messages
  for delete using (auth.uid() = user_id);