-- REI Philippines Hybrid Strategy Workshop Portal
-- Run this SQL in your Supabase SQL Editor to enable Live Hybrid Sync across devices.

create table if not exists public.workshop_sessions (
  id text primary key,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

-- Enable Realtime broadcasts & Postgres changes
alter publication supabase_realtime add table public.workshop_sessions;

-- Allow anonymous workshop participants and facilitators to read/write the shared session
alter table public.workshop_sessions enable row level security;

create policy "Workshop session read"
  on public.workshop_sessions
  for select
  to anon, authenticated
  using (true);

create policy "Workshop session write"
  on public.workshop_sessions
  for insert
  to anon, authenticated
  with check (true);

create policy "Workshop session update"
  on public.workshop_sessions
  for update
  to anon, authenticated
  using (true)
  with check (true);
