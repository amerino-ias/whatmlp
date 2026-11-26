-- What MLP are you? Supabase schema. Paste into Supabase → SQL Editor → Run (safe to re-run).
--
-- Security model: the page uses the public "anon" key. With row-level security on, anon can only
-- INSERT rows that pass the checks below; it cannot read, update or delete rows. Aggregated stats
-- come only from herd_stats(), a SECURITY DEFINER function that returns counts and recent nicknames.

create table if not exists public.results (
  id          uuid primary key default gen_random_uuid(),
  session_id  text not null check (length(session_id) between 8 and 64),
  nickname    text check (length(nickname) <= 40),
  segment     text check (segment in ('tech', 'nontech', 'brony')),
  pony        text not null check (pony ~ '^[a-z0-9_]{2,32}$'),
  runner_up   text check (runner_up ~ '^[a-z0-9_]{2,32}$'),
  match_pct   real check (match_pct between 0 and 100),
  traits      jsonb check (pg_column_size(traits) < 2000),
  answers     jsonb check (pg_column_size(answers) < 4000),
  created_at  timestamptz not null default now()
);
create index if not exists results_session_idx on public.results (session_id, created_at desc);

alter table public.results enable row level security;
revoke all on public.results from anon, authenticated;
grant insert (session_id, nickname, segment, pony, runner_up, match_pct, traits, answers)
  on public.results to anon;

drop policy if exists "anon can insert results" on public.results;
create policy "anon can insert results" on public.results
  for insert to anon with check (true);

-- Herd stats: latest result per browser session, split by segment, plus the 12 newest nicknames.
create or replace function public.herd_stats()
returns json
language sql
stable
security definer
set search_path = public
as $$
  with latest as (
    select distinct on (session_id) pony, coalesce(segment, 'unknown') as segment
    from results order by session_id, created_at desc
  ),
  by_pony as (select pony, count(*) as n from latest group by pony),
  by_seg as (
    select segment, json_object_agg(pony, n) as ponies
    from (select segment, pony, count(*) as n from latest group by segment, pony) s
    group by segment
  ),
  recent as (
    select nickname, pony from results where nickname is not null and nickname <> ''
    order by created_at desc limit 12
  )
  select json_build_object(
    'total',    (select count(*) from latest),
    'ponies',   coalesce((select json_object_agg(pony, n) from by_pony), '{}'::json),
    'segments', coalesce((select json_object_agg(segment, ponies) from by_seg), '{}'::json),
    'recent',   coalesce((select json_agg(json_build_object('nickname', nickname, 'pony', pony)) from recent), '[]'::json)
  );
$$;

revoke all on function public.herd_stats() from public;
grant execute on function public.herd_stats() to anon;
