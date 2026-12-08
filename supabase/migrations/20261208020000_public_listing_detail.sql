-- Migration: 20261208020000_public_listing_detail.sql
--
-- Single-listing read for the public detail page (same shape as
-- public_listings), and tighten create_project_request: Supabase default
-- privileges hand anon execute on new functions, `revoke ... from public`
-- does not remove that. The function already rejects a null auth.uid(); this
-- removes the surface entirely.

create or replace function public.public_listing(p_id uuid)
returns table (
  id uuid,
  title text,
  category text,
  description text,
  price_kurus bigint,
  delivery_days int,
  revisions int,
  includes text[],
  excludes text[],
  published_at timestamptz,
  freelancer_public_id text,
  freelancer_name text,
  freelancer_headline text,
  completed_contracts bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    l.id, l.title, l.category, l.description, l.price_kurus, l.delivery_days,
    l.revisions, l.includes, l.excludes, l.published_at,
    p.public_id, p.full_name, p.headline,
    (
      select count(*) from public.contracts c
      where c.freelancer_id = p.id and c.status = 'FULFILLED'
    )
  from public.service_listings l
  join public.profiles p on p.id = l.freelancer_id
  where l.id = p_id and l.status = 'PUBLISHED';
$$;

revoke all on function public.public_listing(uuid) from public;
grant execute on function public.public_listing(uuid) to anon, authenticated;

revoke execute on function public.create_project_request(text, text, text, text, bigint, bigint, uuid) from anon;
