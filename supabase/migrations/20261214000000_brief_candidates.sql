-- "Projeni anlat": freelancers that fit a client's brief.
-- Spec: docs/superpowers/specs/2026-12-14-projeni-anlat-design.md
--
-- Same rows and columns as public_freelancers(), plus:
--   match_rank      ts_rank of the brief against references (A), headline (B), bio (C)
--   match_reference title of the most similar reference project, or null.
--                   "Similar" needs 2 shared stems (1 when the brief has 2 or
--                   fewer), so one generic word ("yeni") is not similar work.
-- Order: has a similar reference, then Pro, then rank, then newest.
-- Keep /freelancerlar/siralama-politikasi in step with this order.
-- The brief is only read, never stored.

create or replace function public.public_brief_candidates(
  p_services text[] default null,
  p_query text default '',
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

revoke all on function public.public_brief_candidates(text[], text, int, int) from public;
grant execute on function public.public_brief_candidates(text[], text, int, int) to anon, authenticated;
