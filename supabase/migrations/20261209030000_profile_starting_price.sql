-- Migration: 20261209030000_profile_starting_price.sql
--
-- Optional "starting from" price a freelancer sets on their PROFILE, so a
-- client sees a rough budget before asking for a quote. It is a hint, not an
-- offer: the real price still comes from the quote exchange.

alter table public.profiles
  add column if not exists starting_price_kurus bigint
  check (starting_price_kurus is null or starting_price_kurus between 100 and 100000000000);

drop function if exists public.public_freelancers(text[], int, int);
drop function if exists public.public_featured_freelancers(text[], int);
drop function if exists public.public_freelancer(text);

create function public.public_freelancers(
  p_services text[] default null,
  p_limit int default 24,
  p_offset int default 0
)
returns table (
  public_id text,
  full_name text,
  headline text,
  bio text,
  location text,
  services text[],
  is_pro boolean,
  featured boolean,
  reference_count bigint,
  preview_references jsonb,
  completed_contracts bigint,
  starting_price_kurus bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.public_id, p.full_name, p.headline, p.bio, p.location, p.services,
    public.is_pro(p.id),
    coalesce(p.featured_until > now(), false),
    (select count(*) from public.profile_references r where r.freelancer_id = p.id),
    coalesce((
      select jsonb_agg(jsonb_build_object('title', x.title, 'year', x.year) order by x.sort, x.created_at)
      from (
        select r.title, r.year, r.sort, r.created_at
        from public.profile_references r
        where r.freelancer_id = p.id
        order by r.sort, r.created_at
        limit 3
      ) x
    ), '[]'::jsonb),
    (select count(*) from public.contracts c where c.freelancer_id = p.id and c.status = 'FULFILLED'),
    p.starting_price_kurus
  from public.profiles p
  where p.is_listed
    and p.role = 'FREELANCER'
    and p.suspended_at is null
    and (p_services is null or p.services && p_services)
  order by public.is_pro(p.id) desc, p.listed_at desc
  limit least(greatest(coalesce(p_limit, 24), 1), 48)
  offset greatest(coalesce(p_offset, 0), 0);
$$;

revoke all on function public.public_freelancers(text[], int, int) from public;
grant execute on function public.public_freelancers(text[], int, int) to anon, authenticated;

create function public.public_featured_freelancers(
  p_services text[] default null,
  p_limit int default 6
)
returns table (
  public_id text,
  full_name text,
  headline text,
  bio text,
  location text,
  services text[],
  is_pro boolean,
  featured boolean,
  reference_count bigint,
  preview_references jsonb,
  completed_contracts bigint,
  starting_price_kurus bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select f.public_id, f.full_name, f.headline, f.bio, f.location, f.services, f.is_pro,
         f.featured, f.reference_count, f.preview_references, f.completed_contracts,
         f.starting_price_kurus
  from (
    select
      p.public_id, p.full_name, p.headline, p.bio, p.location, p.services,
      public.is_pro(p.id) as is_pro,
      true as featured,
      (select count(*) from public.profile_references r where r.freelancer_id = p.id) as reference_count,
      coalesce((
        select jsonb_agg(jsonb_build_object('title', x.title, 'year', x.year) order by x.sort, x.created_at)
        from (
          select r.title, r.year, r.sort, r.created_at
          from public.profile_references r
          where r.freelancer_id = p.id
          order by r.sort, r.created_at
          limit 3
        ) x
      ), '[]'::jsonb) as preview_references,
      (select count(*) from public.contracts c where c.freelancer_id = p.id and c.status = 'FULFILLED') as completed_contracts,
      p.starting_price_kurus as starting_price_kurus,
      p.id as pid
    from public.profiles p
    where p.is_listed
      and p.role = 'FREELANCER'
      and p.suspended_at is null
      and p.featured_until > now()
      and (p_services is null or p.services && p_services)
  ) f
  -- Rotation is deterministic per hour: cache-friendly, slot holders take turns.
  order by md5(f.pid::text || to_char(now(), 'YYYYMMDDHH24'))
  limit least(greatest(coalesce(p_limit, 6), 1), 12);
$$;

revoke all on function public.public_featured_freelancers(text[], int) from public;
grant execute on function public.public_featured_freelancers(text[], int) to anon, authenticated;

create function public.public_freelancer(p_public_id text)
returns table (
  public_id text,
  full_name text,
  headline text,
  bio text,
  location text,
  website_url text,
  services text[],
  skills text[],
  is_pro boolean,
  featured boolean,
  member_since timestamptz,
  completed_contracts bigint,
  project_references jsonb,
  starting_price_kurus bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.public_id, p.full_name, p.headline, p.bio, p.location, p.website_url,
    p.services, p.skills,
    public.is_pro(p.id),
    coalesce(p.featured_until > now(), false),
    p.created_at,
    (select count(*) from public.contracts c where c.freelancer_id = p.id and c.status = 'FULFILLED'),
    coalesce((
      select jsonb_agg(
        jsonb_build_object('title', r.title, 'description', r.description, 'url', r.url, 'year', r.year)
        order by r.sort, r.created_at
      )
      from public.profile_references r
      where r.freelancer_id = p.id
    ), '[]'::jsonb),
    p.starting_price_kurus
  from public.profiles p
  where p.public_id = upper(btrim(p_public_id))
    and p.is_listed
    and p.role = 'FREELANCER'
    and p.suspended_at is null;
$$;

revoke all on function public.public_freelancer(text) from public;
grant execute on function public.public_freelancer(text) to anon, authenticated;
