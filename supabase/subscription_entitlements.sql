-- BauKlar DE PRO subscription enforcement.
-- Review and apply to the connected Supabase project before enabling paid checkout.

alter table public.subscriptions
  add column if not exists cancel_at_period_end boolean not null default false;
-- The Stripe webhook is the only application path that should write subscriptions.

create or replace function public.enforce_bauklar_subscription()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_plan text;
  v_status text;
  v_active_projects integer;
begin
  select plan, status
    into v_plan, v_status
  from public.subscriptions
  where user_id = new.user_id;

  if coalesce(v_status, 'inactive') not in ('active', 'trialing') then
    raise exception 'SUBSCRIPTION_REQUIRED'
      using errcode = 'P0001',
            detail = 'Choose and activate a BauKlar DE PRO subscription to save projects and calculations.';
  end if;

  if tg_table_name = 'projects' then
    if new.status = 'active' and v_plan = 'start' then
      select count(*)::integer
        into v_active_projects
      from public.projects
      where user_id = new.user_id
        and status = 'active'
        and id <> new.id;

      if v_active_projects >= 3 then
        raise exception 'START_PROJECT_LIMIT'
          using errcode = 'P0001',
                detail = 'START includes up to 3 active projects. Upgrade to PRO for unlimited projects.';
      end if;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists projects_subscription_entitlement on public.projects;
create trigger projects_subscription_entitlement
before insert or update of user_id, status on public.projects
for each row execute function public.enforce_bauklar_subscription();

drop trigger if exists calculations_subscription_entitlement on public.calculations;
create trigger calculations_subscription_entitlement
before insert or update of user_id on public.calculations
for each row execute function public.enforce_bauklar_subscription();

-- Prevent browser clients from changing billing state. Webhook server uses service_role/secret key.
drop policy if exists subscriptions_update_own on public.subscriptions;
drop policy if exists subscriptions_insert_own on public.subscriptions;
