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

-- My Peace admin view
-- Run this once in the Supabase SQL editor (after schema.sql).
--
-- Only the emails listed in public.app_admins can read the overview. The
-- app_admins table has RLS on and no client grants, and admin_overview()
-- checks the caller's own auth.uid() email inside Postgres before returning
-- anything. Everyone else gets { is_admin: false, users: [] }.

create table if not exists public.app_admins (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.app_admins enable row level security;
revoke all on table public.app_admins from public, anon, authenticated;

insert into public.app_admins (email)
values
  ('zethlaurence.manalo@hcdc.edu.ph'),
  ('zethlaurencemanalo@gmail.com')
on conflict (email) do nothing;

-- Snapshots store localStorage strings inside JSON, so parse them safely.
create or replace function public.admin_try_jsonb(raw text)
returns jsonb
language plpgsql
immutable
set search_path = pg_catalog
as $$
begin
  if raw is null or raw = '' then
    return null;
  end if;
  return raw::jsonb;
exception when others then
  return null;
end;
$$;

revoke all on function public.admin_try_jsonb(text)
  from public, anon, authenticated;

create or replace function public.admin_overview()
returns jsonb
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  caller_email text;
  caller_is_admin boolean := false;
  rows_json jsonb := '[]'::jsonb;
begin
  if auth.uid() is null then
    return jsonb_build_object('is_admin', false, 'users', '[]'::jsonb);
  end if;

  select lower(u.email)
    into caller_email
    from auth.users u
   where u.id = auth.uid();

  select exists (
    select 1
      from public.app_admins a
     where lower(a.email) = caller_email
  )
    into caller_is_admin;

  if not coalesce(caller_is_admin, false) then
    return jsonb_build_object('is_admin', false, 'users', '[]'::jsonb);
  end if;

  with parsed as (
    select
      u.id as user_id,
      u.email,
      u.created_at as account_created,
      u.last_sign_in_at,
      (u.email_confirmed_at is not null) as email_confirmed,
      exists (
        select 1 from public.app_admins a where lower(a.email) = lower(u.email)
      ) as is_admin,
      s.updated_at as last_synced,
      public.admin_try_jsonb(s.data->'values'->>'agenda-profile') as profile,
      public.admin_try_jsonb(s.data->'values'->>'agenda-tasks') as tasks,
      public.admin_try_jsonb(s.data->'values'->>'agenda-notes') as notes,
      public.admin_try_jsonb(s.data->'values'->>'agenda-images') as images,
      public.admin_try_jsonb(s.data->'values'->>'agenda-focus') as focus,
      public.admin_try_jsonb(s.data->'values'->>'agenda-quotes') as quotes
    from auth.users u
    left join public.peace_snapshots s on s.user_id = u.id
  )
  select coalesce(
           jsonb_agg(
             jsonb_build_object(
               'user_id', p.user_id,
               'email', p.email,
               'name', coalesce(p.profile->>'name', ''),
               'is_admin', p.is_admin,
               'email_confirmed', p.email_confirmed,
               'account_created', p.account_created,
               'last_sign_in_at', p.last_sign_in_at,
               'last_synced', p.last_synced,
               'counts', jsonb_build_object(
                 'tasks', case when jsonb_typeof(p.tasks) = 'array' then jsonb_array_length(p.tasks) else 0 end,
                 'notes', case when jsonb_typeof(p.notes) = 'array' then jsonb_array_length(p.notes) else 0 end,
                 'photos', case when jsonb_typeof(p.images) = 'array' then jsonb_array_length(p.images) else 0 end,
                 'focus', case when jsonb_typeof(p.focus) = 'array' then jsonb_array_length(p.focus) else 0 end,
                 'quotes', case when jsonb_typeof(p.quotes) = 'array' then jsonb_array_length(p.quotes) else 0 end
               )
             )
             order by p.last_sign_in_at desc nulls last, p.account_created desc
           ),
           '[]'::jsonb
         )
    into rows_json
    from parsed p;

  return jsonb_build_object('is_admin', true, 'users', rows_json);
end;
$$;

revoke all on function public.admin_overview() from public, anon;
grant execute on function public.admin_overview() to authenticated;
