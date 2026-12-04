-- BauKlar DE PRO — schema baseline matching the connected Supabase project.
-- Apply only to a fresh project. For an existing database, use reviewed migrations.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  language text not null default 'de' check (language in ('de','ru')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  customer text,
  location text,
  status text not null default 'active' check (status in ('active','completed','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  total_offer numeric not null default 0,
  total_profit numeric not null default 0
);

create table if not exists public.calculations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  trade text not null check (trade in ('maler','trockenbau','spachtel','boden')),
  area_m2 numeric not null default 0,
  layers numeric not null default 1,
  waste_percent numeric not null default 0,
  consumption_per_m2 numeric not null default 0,
  material_unit_price numeric not null default 0,
  minutes_per_m2 numeric not null default 0,
  hourly_rate numeric not null default 0,
  overhead_percent numeric not null default 0,
  target_margin_percent numeric not null default 0,
  material_quantity numeric not null default 0,
  materials jsonb not null default '[]'::jsonb,
  material_cost numeric not null default 0,
  labor_hours numeric not null default 0,
  labor_cost numeric not null default 0,
  cost_total numeric not null default 0,
  offer_price numeric not null default 0,
  estimated_profit numeric not null default 0,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','start','pro','business')),
  status text not null default 'inactive' check (status in ('inactive','trialing','active','past_due','canceled')),
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_user_id_idx on public.projects(user_id);
create index if not exists calculations_user_id_idx on public.calculations(user_id);
alter table public.calculations add column if not exists materials jsonb not null default '[]'::jsonb;

create index if not exists calculations_project_id_idx on public.calculations(project_id);
create index if not exists subscriptions_user_id_idx on public.subscriptions(user_id);

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.calculations enable row level security;
alter table public.subscriptions enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles for select using ((select auth.uid()) = id);
drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles for insert with check ((select auth.uid()) = id);
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists projects_select_own on public.projects;
create policy projects_select_own on public.projects for select using ((select auth.uid()) = user_id);
drop policy if exists projects_insert_own on public.projects;
create policy projects_insert_own on public.projects for insert with check ((select auth.uid()) = user_id);
drop policy if exists projects_update_own on public.projects;
create policy projects_update_own on public.projects for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists projects_delete_own on public.projects;
create policy projects_delete_own on public.projects for delete using ((select auth.uid()) = user_id);

drop policy if exists calculations_select_own on public.calculations;
create policy calculations_select_own on public.calculations for select using ((select auth.uid()) = user_id);
drop policy if exists calculations_insert_own on public.calculations;
create policy calculations_insert_own on public.calculations for insert with check ((select auth.uid()) = user_id);
drop policy if exists calculations_update_own on public.calculations;
create policy calculations_update_own on public.calculations for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists calculations_delete_own on public.calculations;
create policy calculations_delete_own on public.calculations for delete using ((select auth.uid()) = user_id);

drop policy if exists subscriptions_select_own on public.subscriptions;
create policy subscriptions_select_own on public.subscriptions for select using ((select auth.uid()) = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', ''))
  on conflict (id) do nothing;
  insert into public.subscriptions (user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
