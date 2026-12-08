-- Migration: 20261209000000_listing_boosts.sql
--
-- "Öne çıkar" (boost): a freelancer pays a one-time fee to put ONE listing in
-- the featured strip for 7 days. Not a subscription, no job promise.
--
--   * service_listings.featured_until  - when the featured window ends.
--   * listing_boosts                   - one row per purchase attempt/payment.
--   * create_listing_boost(listing)    - owner reserves a PENDING boost; checks
--                                        ownership, PUBLISHED, slot cap, rate.
--   * apply_listing_boost(boost, ref)  - service_role only (Polar webhook):
--                                        PENDING -> PAID once, extends window.
--   * public_featured_listings(...)    - anon read for the strip.
--
-- featured_until is the thing being sold, so an owner must never be able to
-- write it through the owner UPDATE policy. A trigger rejects any change that
-- does not come from service_role.

-- ---------------------------------------------------------------------------
-- featured_until + write guard
-- ---------------------------------------------------------------------------

alter table public.service_listings
  add column if not exists featured_until timestamptz;

create index if not exists service_listings_featured_idx
  on public.service_listings (category, featured_until)
  where featured_until is not null;

create or replace function public.guard_listing_featured()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(auth.role(), '') = 'service_role' then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if new.featured_until is not null then
      raise exception 'featured_until is set by payment only'
        using errcode = 'insufficient_privilege';
    end if;
  elsif new.featured_until is distinct from old.featured_until then
    raise exception 'featured_until is set by payment only'
      using errcode = 'insufficient_privilege';
  end if;
  return new;
end;
$$;

create trigger service_listings_guard_featured
  before insert or update on public.service_listings
  for each row execute function public.guard_listing_featured();

-- ---------------------------------------------------------------------------
-- listing_boosts
-- ---------------------------------------------------------------------------

create table if not exists public.listing_boosts (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.service_listings(id) on delete cascade,
  freelancer_id uuid not null references public.profiles(id) on delete cascade,
  days int not null default 7 check (days between 1 and 30),
  payment_status text not null default 'PENDING' check (payment_status in ('PENDING', 'PAID')),
  provider_reference text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists listing_boosts_owner_idx
  on public.listing_boosts (freelancer_id, created_at desc);

alter table public.listing_boosts enable row level security;

-- Owner (and admin) can read. There is deliberately no insert/update/delete
-- policy: rows are created by create_listing_boost() and paid by
-- apply_listing_boost(), both security definer.
create policy listing_boosts_select_owner_or_admin on public.listing_boosts
  for select using (freelancer_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- create_listing_boost: reserve a PENDING boost before the checkout
-- ---------------------------------------------------------------------------

create or replace function public.create_listing_boost(p_listing_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_listing public.service_listings%rowtype;
  v_featured int;
  v_recent int;
  v_id uuid;
  c_slots constant int := 6;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = 'insufficient_privilege';
  end if;

  select * into v_listing from public.service_listings where id = p_listing_id;
  if not found or v_listing.freelancer_id <> v_uid then
    raise exception 'listing not found' using errcode = 'no_data_found';
  end if;
  if v_listing.status <> 'PUBLISHED' then
    raise exception 'only a published listing can be boosted' using errcode = 'check_violation';
  end if;

  -- Slot cap per category. Extending a listing that already holds a slot is
  -- always allowed. (Soft cap: a payment that completes after the strip filled
  -- in the meantime is still honoured.)
  if v_listing.featured_until is null or v_listing.featured_until <= now() then
    select count(*) into v_featured
    from public.service_listings
    where category = v_listing.category
      and status = 'PUBLISHED'
      and featured_until > now();
    if v_featured >= c_slots then
      raise exception 'no featured slots left in this category' using errcode = 'check_violation';
    end if;
  end if;

  select count(*) into v_recent
  from public.listing_boosts
  where freelancer_id = v_uid and created_at > now() - interval '24 hours';
  if v_recent >= 10 then
    raise exception 'too many boost attempts' using errcode = 'check_violation';
  end if;

  insert into public.listing_boosts (listing_id, freelancer_id)
  values (p_listing_id, v_uid)
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.create_listing_boost(uuid) from public, anon;
grant execute on function public.create_listing_boost(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- apply_listing_boost: payment confirmed (Polar webhook, service_role only)
-- ---------------------------------------------------------------------------

create or replace function public.apply_listing_boost(p_boost_id uuid, p_provider_reference text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_listing_id uuid;
  v_days int;
begin
  -- PENDING -> PAID exactly once: a redelivered webhook matches nothing and
  -- does not extend the window a second time.
  update public.listing_boosts
  set payment_status = 'PAID', provider_reference = p_provider_reference, paid_at = now()
  where id = p_boost_id and payment_status = 'PENDING'
  returning listing_id, days into v_listing_id, v_days;

  if not found then
    return false;
  end if;

  update public.service_listings
  set featured_until = greatest(coalesce(featured_until, now()), now()) + make_interval(days => v_days)
  where id = v_listing_id;

  return true;
end;
$$;

revoke all on function public.apply_listing_boost(uuid, text) from public, anon, authenticated;
grant execute on function public.apply_listing_boost(uuid, text) to service_role;

-- ---------------------------------------------------------------------------
-- public_featured_listings: the strip. Same shape as public_listing.
-- Rotation is deterministic per hour so the page stays cache-friendly while
-- slot holders still take turns being first.
-- ---------------------------------------------------------------------------

create or replace function public.public_featured_listings(p_category text default null, p_limit int default 6)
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
  where l.status = 'PUBLISHED'
    and l.featured_until > now()
    and (p_category is null or l.category = p_category)
  order by md5(l.id::text || to_char(now(), 'YYYYMMDDHH24'))
  limit least(greatest(p_limit, 1), 12);
$$;

revoke all on function public.public_featured_listings(text, int) from public;
grant execute on function public.public_featured_listings(text, int) to anon, authenticated;
