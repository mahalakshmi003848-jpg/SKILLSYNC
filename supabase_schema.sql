-- SkillSync AI — Supabase PostgreSQL Schema & Row Level Security
-- Paste and run this script in your Supabase Dashboard -> SQL Editor.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  education text not null default '',
  qualification text not null default '',
  experience_level text not null default 'Student',
  preferred_role text not null default '',
  career_interests jsonb not null default '[]'::jsonb,
  onboarding_completed boolean not null default false,
  mandatory_weight integer not null default 2,
  preferred_weight integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.analyses (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  job_title text not null,
  company_name text not null default '',
  experience_required text not null default '',
  is_demo_sample boolean not null default false,
  calculable boolean not null default true,
  match_score integer,
  resume_summary jsonb not null,
  resume_snapshot jsonb not null,
  job_input jsonb not null,
  scoring jsonb not null,
  skills jsonb not null,
  insights jsonb not null,
  roadmap jsonb not null,
  resources jsonb not null,
  projects jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_analyses_user_created
  on public.analyses (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.analyses enable row level security;

-- Profiles RLS Policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Analyses RLS Policies
drop policy if exists "Users can view own analyses" on public.analyses;
create policy "Users can view own analyses"
  on public.analyses for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own analyses" on public.analyses;
create policy "Users can insert own analyses"
  on public.analyses for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own analyses" on public.analyses;
create policy "Users can update own analyses"
  on public.analyses for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own analyses" on public.analyses;
create policy "Users can delete own analyses"
  on public.analyses for delete
  using (auth.uid() = user_id);
