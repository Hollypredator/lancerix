-- Founding Freelancer: the first 100 freelancer sign-ups get a permanent badge.
--
-- profiles.founding_number is 1..100, unique, assigned once at sign-up by a
-- trigger (never reused, never renumbered). Existing freelancers are numbered
-- by created_at so the badge is fair to everyone who is already here.
-- Users cannot write the column: a guard trigger refuses any change that does
-- not come from service_role / the database owner.

alter table public.profiles
  add column if not exists founding_number smallint
    check (founding_number between 1 and 100);

create unique index if not exists profiles_founding_number_key
  on public.profiles (founding_number)
  where founding_number is not null;

-- Backfill: the first 100 freelancers by sign-up time.
with ranked as (
  select id, row_number() over (order by created_at, id) as n
  from public.profiles
  where role = 'FREELANCER'
    and founding_number is null
)
update public.profiles p
set founding_number = ranked.n
from ranked
where p.id = ranked.id
  and ranked.n <= 100
  and not exists (
    select 1 from public.profiles q where q.founding_number = ranked.n
  );

create or replace function public.assign_founding_number()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_next int;
begin
  if new.role is distinct from 'FREELANCER' then
    new.founding_number := null;
    return new;
  end if;

  -- Serialise concurrent sign-ups so two people never get the same number.
  perform pg_advisory_xact_lock(hashtext('profiles_founding_number'));

  select coalesce(max(founding_number), 0) + 1
    into v_next
  from public.profiles;

  new.founding_number := case when v_next <= 100 then v_next else null end;
  return new;
end;
$$;

drop trigger if exists profiles_assign_founding_number on public.profiles;
create trigger profiles_assign_founding_number
  before insert on public.profiles
  for each row execute function public.assign_founding_number();

create or replace function public.guard_founding_number()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.founding_number is distinct from old.founding_number
     and coalesce(auth.role(), '') <> 'service_role'
     and current_user not in ('postgres', 'supabase_admin') then
    raise exception 'founding_number is assigned by the system'
      using errcode = 'insufficient_privilege';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_founding_number on public.profiles;
create trigger profiles_guard_founding_number
  before update on public.profiles
  for each row execute function public.guard_founding_number();

-- ---------------------------------------------------------------------------
-- Public directory reads, now with founding_number.
-- ---------------------------------------------------------------------------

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
  starting_price_kurus bigint,
  avatar_path text,
  founding_number smallint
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
      select jsonb_agg(
        jsonb_build_object('title', x.title, 'year', x.year, 'image_path', x.image_path, 'image_frame', x.image_frame)
        order by x.sort, x.created_at
      )
      from (
        select r.title, r.year, r.image_path, r.image_frame, r.sort, r.created_at
        from public.profile_references r
        where r.freelancer_id = p.id
        order by r.sort, r.created_at
        limit 3
      ) x
    ), '[]'::jsonb),
    (select count(*) from public.contracts c where c.freelancer_id = p.id and c.status = 'FULFILLED'),
    p.starting_price_kurus,
    p.avatar_path,
    p.founding_number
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
  starting_price_kurus bigint,
  avatar_path text,
  founding_number smallint
)
language sql
stable
security definer
set search_path = public
as $$
  select f.public_id, f.full_name, f.headline, f.bio, f.location, f.services, f.is_pro,
         f.featured, f.reference_count, f.preview_references, f.completed_contracts,
         f.starting_price_kurus, f.avatar_path, f.founding_number
  from (
    select
      p.public_id, p.full_name, p.headline, p.bio, p.location, p.services,
      public.is_pro(p.id) as is_pro,
      true as featured,
      (select count(*) from public.profile_references r where r.freelancer_id = p.id) as reference_count,
      coalesce((
        select jsonb_agg(
          jsonb_build_object('title', x.title, 'year', x.year, 'image_path', x.image_path, 'image_frame', x.image_frame)
          order by x.sort, x.created_at
        )
        from (
          select r.title, r.year, r.image_path, r.image_frame, r.sort, r.created_at
          from public.profile_references r
          where r.freelancer_id = p.id
          order by r.sort, r.created_at
          limit 3
        ) x
      ), '[]'::jsonb) as preview_references,
      (select count(*) from public.contracts c where c.freelancer_id = p.id and c.status = 'FULFILLED') as completed_contracts,
      p.starting_price_kurus as starting_price_kurus,
      p.avatar_path as avatar_path,
      p.founding_number as founding_number,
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
  starting_price_kurus bigint,
  avatar_path text,
  social_links jsonb,
  cover_path text,
  intro_video_id text,
  founding_number smallint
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
        jsonb_build_object(
          'title', r.title, 'description', r.description, 'url', r.url,
          'year', r.year, 'image_path', r.image_path, 'image_frame', r.image_frame
        )
        order by r.sort, r.created_at
      )
      from public.profile_references r
      where r.freelancer_id = p.id
    ), '[]'::jsonb),
    p.starting_price_kurus,
    p.avatar_path,
    p.social_links,
    p.cover_path,
    p.intro_video_id,
    p.founding_number
  from public.profiles p
  where p.public_id = upper(btrim(p_public_id))
    and p.is_listed
    and p.role = 'FREELANCER'
    and p.suspended_at is null;
$$;

revoke all on function public.public_freelancer(text) from public;
grant execute on function public.public_freelancer(text) to anon, authenticated;
