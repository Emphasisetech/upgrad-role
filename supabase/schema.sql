-- Core app schema (run in Supabase SQL editor)
-- This adds:
-- - profiles (user info + dashboard counters)
-- - jobs + applied_jobs (job alerts + user applications)
-- - mentor_messages (AI mentor chat history)

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  is_admin boolean not null default false,
  plan text not null default 'free',
  profile_views int not null default 0,
  nr_score int not null default 0,
  jobs_applied int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep updated_at current
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

-- Users can read their own profile
create policy "Profiles are readable by owner"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

-- Users can insert their own profile
create policy "Profiles are insertable by owner"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

-- Users can update their own profile
create policy "Profiles are updatable by owner"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- ===== Jobs (job alerts) =====
create table if not exists public.jobs (
  id bigserial primary key,
  title text not null,
  company text not null,
  location text,
  salary text,
  created_at timestamptz not null default now()
);

alter table public.jobs enable row level security;

-- Authenticated users can read jobs
create policy "Jobs are readable by authenticated"
on public.jobs
for select
to authenticated
using (true);

-- (Optional) Only service role/admin should insert jobs.
-- We allow inserts/updates/deletes only for admins (profiles.is_admin = true).

create policy "Jobs insertable by admins"
on public.jobs
for insert
to authenticated
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.is_admin = true
  )
);

create policy "Jobs updatable by admins"
on public.jobs
for update
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.is_admin = true
  )
)
with check (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.is_admin = true
  )
);

create policy "Jobs deletable by admins"
on public.jobs
for delete
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.is_admin = true
  )
);

-- ===== Applied jobs (per user) =====
create table if not exists public.applied_jobs (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id bigint not null references public.jobs(id) on delete cascade,
  status text not null default 'applied',
  created_at timestamptz not null default now(),
  unique (user_id, job_id)
);

alter table public.applied_jobs enable row level security;

create policy "Applied jobs readable by owner"
on public.applied_jobs
for select
to authenticated
using (auth.uid() = user_id);

create policy "Applied jobs insertable by owner"
on public.applied_jobs
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Applied jobs updatable by owner"
on public.applied_jobs
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- ===== AI Mentor chat history (per user) =====
create table if not exists public.mentor_threads (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.mentor_threads enable row level security;

create policy "Mentor threads readable by owner"
on public.mentor_threads
for select
to authenticated
using (auth.uid() = user_id);

create policy "Mentor threads insertable by owner"
on public.mentor_threads
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Mentor threads updatable by owner"
on public.mentor_threads
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create table if not exists public.mentor_messages (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  thread_id bigint references public.mentor_threads(id) on delete cascade,
  role text not null check (role in ('user','assistant','system')),
  content text not null,
  created_at timestamptz not null default now()
);

alter table public.mentor_messages add column if not exists thread_id bigint references public.mentor_threads(id) on delete cascade;

alter table public.mentor_messages enable row level security;

create policy "Mentor messages readable by owner"
on public.mentor_messages
for select
to authenticated
using (auth.uid() = user_id);

create policy "Mentor messages insertable by owner"
on public.mentor_messages
for insert
to authenticated
with check (
  auth.uid() = user_id
  and (
    thread_id is null
    or exists (
      select 1
      from public.mentor_threads t
      where t.id = thread_id and t.user_id = auth.uid()
    )
  )
);

-- ===== Helper RPC (optional): increment jobs_applied =====
create or replace function public.increment_jobs_applied(p_user_id uuid)
returns void
language sql
security definer
as $$
  update public.profiles
  set jobs_applied = jobs_applied + 1,
      updated_at = now()
  where id = p_user_id;
$$;

revoke all on function public.increment_jobs_applied(uuid) from public;
grant execute on function public.increment_jobs_applied(uuid) to authenticated;

