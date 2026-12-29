create table public.linkdrop_campaigns (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 64
    and slug not in ('api','admin','configurar','index','view')),
  request_id uuid not null unique,
  fingerprint text not null,
  config jsonb not null check (jsonb_typeof(config) = 'object' and config->>'destination' like 'https://%'),
  active boolean not null default true,
  revision integer not null default 1,
  created_at timestamptz not null default now()
);
alter table public.linkdrop_campaigns enable row level security;
revoke all on public.linkdrop_campaigns from public, anon, authenticated, service_role;
grant select, insert on public.linkdrop_campaigns to service_role;
grant update(config,active,revision) on public.linkdrop_campaigns to service_role;
