-- CV Optimizer — Supabase schema
-- Run in the Supabase SQL editor, or `supabase db push` with this file in supabase/migrations.

create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------------------------
-- profiles: 1:1 with auth.users, holds plan/quota info beyond what auth stores
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  analyses_this_month int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create a profile row whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------------
-- cvs: stores parsed CV text so a user doesn't have to re-upload every time
-- ---------------------------------------------------------------------------
create table if not exists public.cvs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'My CV',
  original_filename text,
  content_text text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.cvs enable row level security;

create policy "cvs: users manage own cvs"
  on public.cvs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index if not exists cvs_user_id_idx on public.cvs (user_id);

-- ---------------------------------------------------------------------------
-- analyses: history of JD-vs-CV analysis runs (written by the backend using the
-- service role key, after verifying the user's JWT — see backend/src/routes/analysis.ts)
-- ---------------------------------------------------------------------------
create table if not exists public.analyses (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users (id) on delete cascade,
  cv_id uuid references public.cvs (id) on delete set null,
  job_title text,
  company text,
  source_url text,
  overall_ats_score int,
  result jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.analyses enable row level security;

-- Users can only read their own history. Inserts happen server-side with the service role
-- key (which bypasses RLS by design), so no insert policy is granted to the client role.
create policy "analyses: users read own analyses"
  on public.analyses for select
  using (auth.uid() = user_id);

create index if not exists analyses_user_id_created_at_idx
  on public.analyses (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Housekeeping: keep updated_at fresh
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_updated_at on public.cvs;
create trigger set_updated_at
  before update on public.cvs
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_updated_at on public.profiles;
create trigger set_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();
