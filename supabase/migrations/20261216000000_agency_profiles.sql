-- Agencies: a second kind of listed profile, shown in its own directory.
--
-- An agency is a FREELANCER account with profiles.is_agency = true: same
-- references, listing rules, quote request, contract, Pro and boost. Every
-- public listing read takes p_agency (default false), so freelancers and
-- agencies never share a list and callers that do not pass it keep getting
-- freelancers only. The homepage gallery stays freelancers only.
--
-- Keep /freelancerlar/siralama-politikasi in step with this.

alter table public.profiles
  add column if not exists is_agency boolean not null default false,
  add column if not exists team_size text
    check (team_size is null or team_size in ('2-5', '6-15', '16-50', '50+'));

drop function if exists public.public_freelancers(text[], int, int);
drop function if exists public.public_featured_freelancers(text[], int);
drop function if exists public.public_brief_candidates(text[], text, int, int);

create function public.public_freelancers(
  p_services text[] default null,
  p_limit int default 24,
  p_offset int default 0,
  p_agency boolean default false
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
    and p.is_agency = coalesce(p_agency, false)
    and (p_services is null or p.services && p_services)
  order by public.is_pro(p.id) desc, p.listed_at desc
  limit least(greatest(coalesce(p_limit, 24), 1), 48)
  offset greatest(coalesce(p_offset, 0), 0);
$$;

revoke all on function public.public_freelancers(text[], int, int, boolean) from public;
grant execute on function public.public_freelancers(text[], int, int, boolean) to anon, authenticated;

create function public.public_featured_freelancers(
  p_services text[] default null,
  p_limit int default 6,
  p_agency boolean default false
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
      and p.is_agency = coalesce(p_agency, false)
      and (p_services is null or p.services && p_services)
  ) f
  -- Rotation is deterministic per hour: cache-friendly, slot holders take turns.
  order by md5(f.pid::text || to_char(now(), 'YYYYMMDDHH24'))
  limit least(greatest(coalesce(p_limit, 6), 1), 12);
$$;

revoke all on function public.public_featured_freelancers(text[], int, boolean) from public;
grant execute on function public.public_featured_freelancers(text[], int, boolean) to anon, authenticated;

create function public.public_brief_candidates(
  p_services text[] default null,
  p_query text default '',
  p_limit int default 24,
  p_offset int default 0,
  p_agency boolean default false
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
  founding_number smallint,
  match_rank real,
  match_reference text
)
language sql
stable
security definer
set search_path = public
as $$
  with q as (
    -- the brief's Turkish stems OR'ed together (null for a stopword-only
    -- brief), the stems themselves, and how many a reference must share
    select
      nullif(replace(plainto_tsquery('turkish', t.txt)::text, ' & ', ' | '), '')::tsquery as q,
      tsvector_to_array(to_tsvector('turkish', t.txt)) as lex,
      case when cardinality(tsvector_to_array(to_tsvector('turkish', t.txt))) <= 2 then 1 else 2 end as need
    from (select left(coalesce(p_query, ''), 1000) as txt) t
  ),
  base as (
    select
      p.*,
      public.is_pro(p.id) as pro,
      (
        select coalesce(
          setweight(to_tsvector('turkish', string_agg(r.title || ' ' || coalesce(r.description, ''), ' ')), 'A'),
          ''::tsvector)
        from public.profile_references r where r.freelancer_id = p.id
      )
      || setweight(to_tsvector('turkish', coalesce(p.headline, '')), 'B')
      || setweight(to_tsvector('turkish', coalesce(p.bio, '')), 'C') as doc
    from public.profiles p
    where p.is_listed
      and p.role = 'FREELANCER'
      and p.is_agency = coalesce(p_agency, false)
      and p.suspended_at is null
      and (p_services is null or cardinality(p_services) = 0 or p.services && p_services)
  ),
  scored as (
    select
      b.*,
      case when q.q is null then 0::real else ts_rank(b.doc, q.q) end as rank,
      (
        select r.title
        from public.profile_references r
        where r.freelancer_id = b.id
          and q.q is not null
          and cardinality(array(
                select unnest(tsvector_to_array(to_tsvector('turkish', r.title || ' ' || coalesce(r.description, ''))))
                intersect
                select unnest(q.lex)
              )) >= q.need
        order by ts_rank(to_tsvector('turkish', r.title || ' ' || coalesce(r.description, '')), q.q) desc,
                 r.sort, r.created_at
        limit 1
      ) as similar
    from base b cross join q
  )
  select
    s.public_id, s.full_name, s.headline, s.bio, s.location, s.services,
    s.pro,
    coalesce(s.featured_until > now(), false),
    (select count(*) from public.profile_references r where r.freelancer_id = s.id),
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
               case when r.showcase_service = any(s.services) then r.showcase_service end as showcase_service,
               (r.showcase_service = any(coalesce(p_services, '{}'::text[]))) as rank_filter,
               (r.showcase_service = any(s.services)) as rank_star
        from public.profile_references r
        where r.freelancer_id = s.id
        order by rank_filter desc nulls last, rank_star desc nulls last, r.sort, r.created_at
        limit 3
      ) x
    ), '[]'::jsonb),
    (select count(*) from public.contracts c where c.freelancer_id = s.id and c.status = 'FULFILLED'),
    s.starting_price_kurus,
    s.avatar_path,
    s.founding_number,
    s.rank,
    s.similar
  from scored s
  order by (s.similar is not null) desc, s.pro desc, s.rank desc, s.listed_at desc
  limit least(greatest(coalesce(p_limit, 24), 1), 48)
  offset greatest(coalesce(p_offset, 0), 0);
$$;

revoke all on function public.public_brief_candidates(text[], text, int, int, boolean) from public;
grant execute on function public.public_brief_candidates(text[], text, int, int, boolean) to anon, authenticated;

create or replace function public.public_reference_gallery(p_limit int default 48)
returns table (
  public_id text,
  full_name text,
  avatar_path text,
  services text[],
  title text,
  year int,
  image_path text,
  showcase_service text,
  pos bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select x.public_id, x.full_name, x.avatar_path, x.services, x.title, x.year,
         x.image_path, x.showcase_service, x.pos
  from (
    select
      p.public_id, p.full_name, p.avatar_path, p.services,
      r.title, r.year, r.image_path,
      case when r.showcase_service = any(p.services) then r.showcase_service end as showcase_service,
      row_number() over (
        partition by p.id
        order by (r.showcase_service = any(p.services)) desc nulls last, r.sort, r.created_at
      ) as pos,
      p.listed_at
    from public.profiles p
    join public.profile_references r on r.freelancer_id = p.id
    where p.is_listed
      and p.role = 'FREELANCER'
      and not p.is_agency
      and p.suspended_at is null
  ) x
  order by x.pos, x.listed_at desc
  limit least(greatest(coalesce(p_limit, 48), 1), 96);
$$;

revoke all on function public.public_reference_gallery(int) from public;
grant execute on function public.public_reference_gallery(int) to anon, authenticated;

-- What a public profile page needs on top of public_freelancer(): whether it
-- is an agency and how big the team is. No row for unlisted profiles.
create function public.public_agency_info(p_public_id text)
returns table (team_size text)
language sql
stable
security definer
set search_path = public
as $$
  select p.team_size
  from public.profiles p
  where p.public_id = p_public_id
    and p.is_agency
    and p.is_listed
    and p.role = 'FREELANCER'
    and p.suspended_at is null;
$$;

revoke all on function public.public_agency_info(text) from public;
grant execute on function public.public_agency_info(text) to anon, authenticated;

-- Signing up as an agency: same trigger as 20260907000000, plus is_agency from
-- the signup metadata. A client can never be an agency.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, public_id, referral_source, is_agency)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    case
      when new.raw_user_meta_data ->> 'role' = 'CLIENT' then 'CLIENT'::public.user_role
      else 'FREELANCER'::public.user_role
    end,
    public.generate_public_id(),
    case new.raw_user_meta_data ->> 'referral_source'
      when 'GOOGLE' then 'GOOGLE'
      when 'SOCIAL_MEDIA' then 'SOCIAL_MEDIA'
      when 'FRIEND_REFERRAL' then 'FRIEND_REFERRAL'
      when 'ADVERTISEMENT' then 'ADVERTISEMENT'
      when 'OTHER' then 'OTHER'
      else null
    end,
    coalesce(new.raw_user_meta_data ->> 'is_agency', '') = 'true'
      and coalesce(new.raw_user_meta_data ->> 'role', '') <> 'CLIENT'
  );
  return new;
end;
$$;
