-- Count Coach: database setup for Supabase.
-- Paste all of this into Supabase > SQL Editor and press Run. It is safe to run again.
-- Supabase Auth keeps logins and passwords. These tables hold only what the app needs.

create table if not exists public.profiles (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  title      text not null default '' check (title in ('', 'Mr.', 'Ms.', 'Mrs.', 'Mx.')),
  last_name  text not null check (char_length(btrim(last_name)) between 1 and 40),
  created_at timestamptz not null default now()
);

-- One row per player: current scores, weak spots, settings and lessons passed.
create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  state      jsonb not null check (jsonb_typeof(state) = 'object' and octet_length(state::text) < 200000),
  rev        integer not null default 1,
  updated_at timestamptz not null default now()
);

-- One row per finished drill. Players can add rows but not change them.
create table if not exists public.drills (
  user_id   uuid not null references auth.users (id) on delete cascade,
  id        text not null check (char_length(id) between 1 and 60),
  lesson    text not null check (char_length(lesson) between 1 and 40),
  correct   integer not null check (correct >= 0),
  answered  integer not null check (answered between 1 and 2000 and answered >= correct),
  passed    boolean not null default false,
  detail    text not null default '' check (char_length(detail) <= 120),
  played_at timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists drills_by_time on public.drills (user_id, played_at desc);

-- People who may see every player. The app cannot change this table; add yourself with the line at the end.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.drills   enable row level security;
alter table public.admins   enable row level security;

revoke all on public.profiles, public.progress, public.drills, public.admins from anon, authenticated;
grant select on public.profiles, public.progress, public.drills to authenticated;
grant insert (user_id, title, last_name), update (user_id, title, last_name) on public.profiles to authenticated;
grant insert (user_id, id, lesson, correct, answered, passed, detail, played_at) on public.drills to authenticated;

drop policy if exists "read own or admin" on public.profiles;
drop policy if exists "add own" on public.profiles;
drop policy if exists "change own" on public.profiles;
create policy "read own or admin" on public.profiles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "add own" on public.profiles for insert to authenticated with check (user_id = (select auth.uid()));
create policy "change own" on public.profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "read own or admin" on public.progress;
create policy "read own or admin" on public.progress for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "read own or admin" on public.drills;
drop policy if exists "add own" on public.drills;
create policy "read own or admin" on public.drills for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "add own" on public.drills for insert to authenticated with check (user_id = (select auth.uid()));

-- Saves the caller's progress. Returns the new revision, or null if another device saved first:
-- the app then reads that copy, combines the two and tries again, so nothing is lost.
create or replace function public.save_progress(p_state jsonb, p_rev integer) returns integer
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); r integer;
begin
  if me is null then raise exception 'not signed in' using errcode = '42501'; end if;
  if coalesce(p_rev, 0) = 0 then
    insert into public.progress (user_id, state) values (me, p_state)
      on conflict (user_id) do nothing returning rev into r;
  else
    update public.progress set state = p_state, rev = rev + 1, updated_at = now()
      where user_id = me and rev = p_rev returning rev into r;
  end if;
  return r;
end $$;

-- The admin's player list, with login details from Supabase Auth.
create or replace function public.admin_players()
returns table (user_id uuid, email text, title text, last_name text, joined timestamptz, last_sign_in timestamptz, state jsonb, updated_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  return query select u.id, u.email::text, p.title, p.last_name, u.created_at, u.last_sign_in_at, g.state, g.updated_at
    from auth.users u left join public.profiles p on p.user_id = u.id left join public.progress g on g.user_id = u.id
    order by g.updated_at desc nulls last limit 500;
end $$;

-- Deletes the caller's login and everything saved under it.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '42501'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.is_admin(), public.save_progress(jsonb, integer), public.admin_players(), public.delete_my_account() from public, anon;
grant execute on function public.is_admin(), public.save_progress(jsonb, integer), public.admin_players(), public.delete_my_account() to authenticated;

-- After you have signed up in the app, make yourself the admin: put your email in the next line,
-- remove the two dashes at its start, and run that line on its own.
-- insert into public.admins (user_id) select id from auth.users where email = 'YOUR_EMAIL' on conflict do nothing;
