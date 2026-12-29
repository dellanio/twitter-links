create table public.linkdrop_stats (
  slug text primary key references public.linkdrop_campaigns(slug),
  visits bigint not null default 0 check (visits >= 0),
  unlocks bigint not null default 0 check (unlocks >= 0)
);
alter table public.linkdrop_stats enable row level security;
revoke all on public.linkdrop_stats from public, anon, authenticated, service_role;
grant select, insert on public.linkdrop_stats to service_role;
grant update(visits, unlocks) on public.linkdrop_stats to service_role;

create function public.linkdrop_count(p_slug text, p_event text)
returns void language sql security invoker set search_path = '' as $$
  insert into public.linkdrop_stats as totals (slug, visits, unlocks)
  select slug, (p_event = 'visit')::integer, (p_event = 'unlock')::integer
  from public.linkdrop_campaigns
  where slug = p_slug and active and p_event in ('visit', 'unlock')
  on conflict (slug) do update set
    visits = totals.visits + excluded.visits,
    unlocks = totals.unlocks + excluded.unlocks;
$$;
revoke all on function public.linkdrop_count(text, text) from public, anon, authenticated;
grant execute on function public.linkdrop_count(text, text) to service_role;
notify pgrst, 'reload schema';
