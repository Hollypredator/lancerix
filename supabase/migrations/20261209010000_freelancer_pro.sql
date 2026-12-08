-- Migration: 20261209010000_freelancer_pro.sql
--
-- Freelancer Pro ($9/month, Polar subscription). What it sells, honestly:
--   * 20 live listings instead of 3,
--   * a "Pro" badge,
--   * Pro listings are listed before free ones in the public grid.
-- No job guarantee. Polar owns the billing lifecycle; this table mirrors it.
--
-- Own table, NOT monitoring_subscriptions: that table's plan_id check and the
-- scanner that reads it belong to the dormant security product.
--
-- The authorization is the live row, read at the point of use (is_pro), never
-- a flag copied onto a profile or listing.

create table if not exists public.freelancer_memberships (
  id uuid primary key default gen_random_uuid(),
  freelancer_id uuid not null unique references public.profiles(id) on delete cascade,
  status text not null default 'PENDING'
    check (status in ('PENDING', 'ACTIVE', 'PAST_DUE', 'CANCELED')),
  provider_reference text,
  -- End of the paid period. A subscription cancelled mid-period stays Pro
  -- until here; a revoked one gets now().
  current_period_end timestamptz,
  canceled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger freelancer_memberships_touch_updated_at
  before update on public.freelancer_memberships
  for each row execute function public.touch_updated_at();

alter table public.freelancer_memberships enable row level security;

-- Read-only for the owner and admins. No insert/update/delete policy: rows are
-- created by start_freelancer_membership() and synced by the webhook
-- (service_role bypasses RLS).
create policy freelancer_memberships_select_owner_or_admin on public.freelancer_memberships
  for select using (freelancer_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- is_pro: the single definition of "currently Pro"
-- ---------------------------------------------------------------------------

create or replace function public.is_pro(p_freelancer_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.freelancer_memberships m
    where m.freelancer_id = p_freelancer_id
      and (
        m.status = 'ACTIVE'
        or (m.status = 'CANCELED' and m.current_period_end > now())
      )
  );
$$;

-- Internal helper: called from security definer functions and the trigger,
-- not part of the public API.
revoke all on function public.is_pro(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- start_freelancer_membership: reserve the row before the checkout
-- ---------------------------------------------------------------------------

create or replace function public.start_freelancer_membership()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = 'insufficient_privilege';
  end if;
  if (select role from public.profiles where id = v_uid) is distinct from 'FREELANCER' then
    raise exception 'only a freelancer can join Pro' using errcode = 'insufficient_privilege';
  end if;
  if public.is_pro(v_uid) then
    raise exception 'already Pro' using errcode = 'check_violation';
  end if;

  insert into public.freelancer_memberships (freelancer_id, status)
  values (v_uid, 'PENDING')
  on conflict (freelancer_id) do update
    set status = 'PENDING', canceled_at = null
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.start_freelancer_membership() from public, anon;
grant execute on function public.start_freelancer_membership() to authenticated;

-- ---------------------------------------------------------------------------
-- Listing cap: 3 live for free, 20 for Pro. Same trigger, same 5-per-day rule.
-- A downgrade never unpublishes anything; it only blocks publishing more.
-- ---------------------------------------------------------------------------

create or replace function public.enforce_listing_limits()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_recent int;
  v_live int;
  v_cap int;
begin
  if tg_op = 'INSERT' then
    select count(*) into v_recent
    from public.service_listings
    where freelancer_id = new.freelancer_id
      and created_at > now() - interval '24 hours';
    if v_recent >= 5 then
      raise exception 'too many listings created in the last 24 hours'
        using errcode = 'check_violation';
    end if;
  end if;

  if new.status = 'PUBLISHED'
     and (tg_op = 'INSERT' or old.status is distinct from 'PUBLISHED') then
    new.published_at := coalesce(new.published_at, now());
    v_cap := case when public.is_pro(new.freelancer_id) then 20 else 3 end;
    select count(*) into v_live
    from public.service_listings
    where freelancer_id = new.freelancer_id
      and status = 'PUBLISHED'
      and id is distinct from new.id;
    if v_live >= v_cap then
      raise exception 'too many published listings'
        using errcode = 'check_violation';
    end if;
  end if;

  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Public reads grow a freelancer_is_pro column (return type changes, so the
-- functions are dropped and recreated). The grid lists Pro first, then newest.
-- ---------------------------------------------------------------------------

drop function if exists public.public_listings(text, int, int);
drop function if exists public.public_listing(uuid);
drop function if exists public.public_featured_listings(text, int);

create function public.public_listings(
  p_category text default null,
  p_limit int default 24,
  p_offset int default 0
)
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
  completed_contracts bigint,
  freelancer_is_pro boolean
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
    ),
    public.is_pro(p.id)
  from public.service_listings l
  join public.profiles p on p.id = l.freelancer_id
  where l.status = 'PUBLISHED'
    and (p_category is null or l.category = p_category)
  order by public.is_pro(p.id) desc, l.created_at desc
  limit least(greatest(coalesce(p_limit, 24), 1), 48)
  offset greatest(coalesce(p_offset, 0), 0);
$$;

create function public.public_listing(p_id uuid)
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
  completed_contracts bigint,
  freelancer_is_pro boolean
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
    ),
    public.is_pro(p.id)
  from public.service_listings l
  join public.profiles p on p.id = l.freelancer_id
  where l.id = p_id and l.status = 'PUBLISHED';
$$;

create function public.public_featured_listings(p_category text default null, p_limit int default 6)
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
  completed_contracts bigint,
  freelancer_is_pro boolean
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
    ),
    public.is_pro(p.id)
  from public.service_listings l
  join public.profiles p on p.id = l.freelancer_id
  where l.status = 'PUBLISHED'
    and l.featured_until > now()
    and (p_category is null or l.category = p_category)
  order by md5(l.id::text || to_char(now(), 'YYYYMMDDHH24'))
  limit least(greatest(p_limit, 1), 12);
$$;

revoke all on function public.public_listings(text, int, int) from public;
revoke all on function public.public_listing(uuid) from public;
revoke all on function public.public_featured_listings(text, int) from public;
grant execute on function public.public_listings(text, int, int) to anon, authenticated;
grant execute on function public.public_listing(uuid) to anon, authenticated;
grant execute on function public.public_featured_listings(text, int) to anon, authenticated;
