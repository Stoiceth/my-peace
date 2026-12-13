-- My Peace cloud sync
-- Run this once in the Supabase SQL editor.

create table if not exists public.peace_snapshots (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.peace_snapshots enable row level security;

drop policy if exists "own snapshot select" on public.peace_snapshots;
create policy "own snapshot select" on public.peace_snapshots
  for select using (auth.uid() = user_id);

drop policy if exists "own snapshot insert" on public.peace_snapshots;
create policy "own snapshot insert" on public.peace_snapshots
  for insert with check (auth.uid() = user_id);

drop policy if exists "own snapshot update" on public.peace_snapshots;
create policy "own snapshot update" on public.peace_snapshots
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own snapshot delete" on public.peace_snapshots;
create policy "own snapshot delete" on public.peace_snapshots
  for delete using (auth.uid() = user_id);

-- Make the table reachable through the Data API even if the project was
-- created without "Grant API access to new tables automatically".
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.peace_snapshots to authenticated;
