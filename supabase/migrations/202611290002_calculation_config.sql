create table if not exists public.calculation_config (
 key text primary key,
 config jsonb not null,
 updated_at timestamptz not null default now(),
 updated_by uuid references auth.users(id) on delete set null
);
alter table public.calculation_config enable row level security;
drop policy if exists calculation_config_read_public on public.calculation_config;
create policy calculation_config_read_public on public.calculation_config for select using (true);
insert into public.calculation_config(key,config) values ('default',
'{"spread":0.12,"region":{"Baden-Württemberg":1.024,"Bayern":1.086,"Berlin":1.232,"Brandenburg":0.936,"Bremen":0.937,"Hamburg":1.225,"Hessen":0.981,"Mecklenburg-Vorpommern":0.974,"Niedersachsen":0.830,"Nordrhein-Westfalen":0.890,"Rheinland-Pfalz":0.993,"Saarland":0.970,"Sachsen":0.918,"Sachsen-Anhalt":0.843,"Schleswig-Holstein":0.955,"Thüringen":0.903},"tradeDefaults":{"maler":{"c":0.18,"p":8.5,"m":12,"l":42},"trockenbau":{"c":1.08,"p":2.4,"m":35,"l":45},"spachtel":{"c":1.2,"p":1.1,"m":18,"l":42},"boden":{"c":1.05,"p":18,"m":25,"l":45}}}'::jsonb)
on conflict(key) do nothing;