-- Showcase stars: a freelancer marks, per specialty, the one reference project
-- they want shown first. It keeps one name from filling the directory previews
-- and the homepage gallery with everything they have ever done.
--
-- profile_references.showcase_service holds a service value from the catalog
-- (the same values as profiles.services). At most one reference per freelancer
-- per service can carry it. A star only counts while that service is still on
-- the profile; the read functions check that, so removing a service quietly
-- retires its star.

alter table public.profile_references
  add column if not exists showcase_service text;

create unique index if not exists profile_references_showcase_key
  on public.profile_references (freelancer_id, showcase_service)
  where showcase_service is not null;

-- Moves a star atomically: clears the service's previous star, then sets the
-- new one. p_service = null removes the star from this reference. Runs with the
-- caller's rights, so RLS keeps it to the owner's own rows.
create or replace function public.set_reference_showcase(
  p_reference_id uuid,
  p_service text
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_owner uuid;
  v_services text[];
begin
  select freelancer_id into v_owner
  from public.profile_references
  where id = p_reference_id;

  if v_owner is null or v_owner is distinct from auth.uid() then
    raise exception 'reference not found' using errcode = 'no_data_found';
  end if;

  if p_service is null or btrim(p_service) = '' then
    update public.profile_references
    set showcase_service = null
    where id = p_reference_id;
    return;
  end if;

  select services into v_services from public.profiles where id = v_owner;
  if not (p_service = any(coalesce(v_services, '{}'::text[]))) then
    raise exception 'service is not on the profile' using errcode = 'check_violation';
  end if;

  update public.profile_references
  set showcase_service = null
  where freelancer_id = v_owner
    and showcase_service = p_service
    and id <> p_reference_id;

  update public.profile_references
  set showcase_service = p_service
  where id = p_reference_id;
end;
$$;

revoke all on function public.set_reference_showcase(uuid, text) from public;
grant execute on function public.set_reference_showcase(uuid, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Directory reads: previews put the starred work for the filtered services
-- first, then any other starred work, then the rest in profile order.
-- ---------------------------------------------------------------------------

drop function if exists public.public_freelancers(text[], int, int);
drop function if exists public.public_featured_freelancers(text[], int);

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
        jsonb_build_object(
          'title', x.title, 'year', x.year,
          'image_path', x.image_path, 'image_frame', x.image_frame,
          'showcase_service', x.showcase_service
        )
        order by x.rank_filter desc nulls last, x.rank_star desc nulls last, x.sort, x.created_at
      )
      from (
        select r.title, r.year, r.image_path, r.image_frame, r.sort, r.created_at,
               case when r.showcase_service = any(p.services) then r.showcase_service end as showcase_service,
               (r.showcase_service = any(coalesce(p_services, '{}'::text[]))) as rank_filter,
               (r.showcase_service = any(p.services)) as rank_star
        from public.profile_references r
        where r.freelancer_id = p.id
        order by rank_filter desc nulls last, rank_star desc nulls last, r.sort, r.created_at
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
          jsonb_build_object(
            'title', x.title, 'year', x.year,
            'image_path', x.image_path, 'image_frame', x.image_frame,
            'showcase_service', x.showcase_service
          )
          order by x.rank_filter desc nulls last, x.rank_star desc nulls last, x.sort, x.created_at
        )
        from (
          select r.title, r.year, r.image_path, r.image_frame, r.sort, r.created_at,
                 case when r.showcase_service = any(p.services) then r.showcase_service end as showcase_service,
                 (r.showcase_service = any(coalesce(p_services, '{}'::text[]))) as rank_filter,
                 (r.showcase_service = any(p.services)) as rank_star
          from public.profile_references r
          where r.freelancer_id = p.id
          order by rank_filter desc nulls last, rank_star desc nulls last, r.sort, r.created_at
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
