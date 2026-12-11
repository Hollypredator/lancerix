-- Homepage gallery: every reference project of every listed freelancer, one
-- row each. Each freelancer's own list is ranked starred-first, then in the
-- order they were entered, so a profile with no star leads with its first
-- reference by default. The caller orders by that position so the gallery
-- rotates through freelancers instead of letting one name fill it.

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
      and p.suspended_at is null
  ) x
  order by x.pos, x.listed_at desc
  limit least(greatest(coalesce(p_limit, 48), 1), 96);
$$;

revoke all on function public.public_reference_gallery(int) from public;
grant execute on function public.public_reference_gallery(int) to anon, authenticated;
