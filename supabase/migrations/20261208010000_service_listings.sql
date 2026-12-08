-- Migration: 20261208010000_service_listings.sql
--
-- Freelancer marketplace, first vertical slice (docs/designs/
-- lancerix-freelancer-pazar-yeri-v2.md): a freelancer publishes fixed-scope
-- service listings, a client picks one and asks for a quote ("teklif iste"),
-- the request feeds the existing contract wizard.
--
-- Decisions recorded in the design doc (eng review, 2026-12-08):
--   1A  project_requests is reused; it gets a listing_id column.
--   2A  trust numbers come from a public aggregate function over FULFILLED
--       contracts only; no contract rows or amounts are exposed.
--   4A  index (status, category, created_at desc) for the public grid.
--
-- RULE CHANGE, on purpose: 20260905000002_project_requests.sql listed four
-- load-bearing rules (addressed, no discovery, no bidding, rate limited).
-- "No discovery" is retired at the LISTING layer only: listings are public and
-- browsable. A request is still addressed to exactly one freelancer (the
-- listing owner), there is still no bidding, and the 5-per-24h limit stays.
-- Requests themselves stay visible to their two parties only.

-- ---------------------------------------------------------------------------
-- service_listings
-- ---------------------------------------------------------------------------

create type public.listing_status as enum ('DRAFT', 'PUBLISHED', 'PAUSED');

create table if not exists public.service_listings (
  id uuid primary key default gen_random_uuid(),
  freelancer_id uuid not null references public.profiles(id) on delete cascade,

  title text not null check (length(btrim(title)) between 3 and 120),
  -- Validated against a catalog in TypeScript, not a DB enum (same approach
  -- as profiles.services): the catalog changes more often than a migration.
  category text not null check (length(btrim(category)) between 2 and 60),
  description text not null check (length(btrim(description)) between 20 and 4000),

  -- The package a contract is generated from. Money is integer kurus.
  price_kurus bigint not null check (price_kurus > 0),
  delivery_days int not null check (delivery_days between 1 and 180),
  revisions int not null default 1 check (revisions between 0 and 20),
  includes text[] not null default '{}' check (cardinality(includes) <= 20),
  excludes text[] not null default '{}' check (cardinality(excludes) <= 20),

  status public.listing_status not null default 'DRAFT',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint service_listings_published_has_date check (
    status <> 'PUBLISHED' or published_at is not null
  )
);

-- Public grid: filter by category, newest first, paginated 24 at a time.
create index if not exists service_listings_grid_idx
  on public.service_listings (status, category, created_at desc);

create index if not exists service_listings_owner_idx
  on public.service_listings (freelancer_id, created_at desc);

create trigger service_listings_touch_updated_at
  before update on public.service_listings
  for each row execute function public.touch_updated_at();

alter table public.service_listings enable row level security;

-- Anyone, signed in or not, sees PUBLISHED listings and nothing else.
create policy service_listings_select_published on public.service_listings
  for select using (status = 'PUBLISHED');

-- The owner also sees their own drafts and paused listings; admins see all.
create policy service_listings_select_owner_or_admin on public.service_listings
  for select using (freelancer_id = auth.uid() or public.is_admin());

create policy service_listings_insert_owner on public.service_listings
  for insert with check (
    freelancer_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'FREELANCER'
    )
  );

-- with check pins freelancer_id: a listing cannot be handed to someone else.
create policy service_listings_update_owner on public.service_listings
  for update using (freelancer_id = auth.uid())
  with check (freelancer_id = auth.uid());

create policy service_listings_delete_owner on public.service_listings
  for delete using (freelancer_id = auth.uid() or public.is_admin());

-- Spam guard (moderation proper is a TODO in TODOS.md): at most 5 new
-- listings per freelancer per 24h and 20 live (non-draft) listings in total.
-- Runs for every role, including the service-role client, so seeding 20
-- listings by hand must spread over several freelancers or days.
create or replace function public.enforce_listing_limits()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_recent int;
  v_live int;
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
    select count(*) into v_live
    from public.service_listings
    where freelancer_id = new.freelancer_id
      and status = 'PUBLISHED'
      and id is distinct from new.id;
    if v_live >= 20 then
      raise exception 'too many published listings'
        using errcode = 'check_violation';
    end if;
  end if;

  return new;
end;
$$;

create trigger service_listings_limits
  before insert or update on public.service_listings
  for each row execute function public.enforce_listing_limits();

-- ---------------------------------------------------------------------------
-- project_requests.listing_id + create_project_request(listing)
-- ---------------------------------------------------------------------------

alter table public.project_requests
  add column if not exists listing_id uuid
    references public.service_listings(id) on delete set null;

create index if not exists project_requests_listing_idx
  on public.project_requests (listing_id)
  where listing_id is not null;

-- The signature grows by one trailing defaulted parameter. The old six-arg
-- overload must go first, otherwise a named-arg RPC call is ambiguous.
drop function if exists public.create_project_request(text, text, text, text, bigint, bigint);

create or replace function public.create_project_request(
  p_freelancer_public_id text default null,
  p_freelancer_email text default null,
  p_title text default null,
  p_brief text default null,
  p_budget_min_kurus bigint default null,
  p_budget_max_kurus bigint default null,
  p_listing_id uuid default null
)
returns public.project_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_role public.user_role;
  v_freelancer_id uuid;
  v_email text := lower(btrim(coalesce(p_freelancer_email, '')));
  v_title text := btrim(coalesce(p_title, ''));
  v_budget_min bigint := p_budget_min_kurus;
  v_budget_max bigint := p_budget_max_kurus;
  v_recent int;
  v_request public.project_requests;
  v_listing public.service_listings;
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = 'insufficient_privilege';
  end if;

  select role into v_role from public.profiles where id = v_uid;
  if v_role is distinct from 'CLIENT' then
    raise exception 'only a client can open a project request'
      using errcode = 'insufficient_privilege';
  end if;

  if p_listing_id is not null then
    -- Listing path: the counterparty is the listing owner, never a parameter.
    if (p_freelancer_public_id is not null and btrim(p_freelancer_public_id) <> '')
       or v_email <> '' then
      raise exception 'a request from a listing is addressed to its owner'
        using errcode = 'check_violation';
    end if;

    select * into v_listing
    from public.service_listings
    where id = p_listing_id and status = 'PUBLISHED';

    if not found then
      raise exception 'listing not found or not published'
        using errcode = 'no_data_found';
    end if;

    v_freelancer_id := v_listing.freelancer_id;
    if v_freelancer_id = v_uid then
      raise exception 'cannot address a request to yourself'
        using errcode = 'check_violation';
    end if;

    if v_title = '' then
      v_title := v_listing.title;
    end if;
    -- The package price is the budget anchor unless the client states one.
    if v_budget_min is null and v_budget_max is null then
      v_budget_min := v_listing.price_kurus;
      v_budget_max := v_listing.price_kurus;
    end if;
  else
    -- Addressed to exactly one freelancer, one way or the other.
    if (p_freelancer_public_id is null or btrim(p_freelancer_public_id) = '')
       and v_email = '' then
      raise exception 'a request must name one freelancer'
        using errcode = 'check_violation';
    end if;

    if p_freelancer_public_id is not null and btrim(p_freelancer_public_id) <> ''
       and v_email <> '' then
      raise exception 'name the freelancer by id or by email, not both'
        using errcode = 'check_violation';
    end if;

    if p_freelancer_public_id is not null and btrim(p_freelancer_public_id) <> '' then
      select id into v_freelancer_id
      from public.profiles
      where public_id = upper(btrim(p_freelancer_public_id));

      if v_freelancer_id is null then
        raise exception 'no account with that Lancerix ID'
          using errcode = 'no_data_found';
      end if;

      if v_freelancer_id = v_uid then
        raise exception 'cannot address a request to yourself'
          using errcode = 'check_violation';
      end if;

      if (select role from public.profiles where id = v_freelancer_id) is distinct from 'FREELANCER' then
        raise exception 'that account is not registered as a freelancer'
          using errcode = 'check_violation';
      end if;
    end if;
  end if;

  select count(*) into v_recent
  from public.project_requests
  where client_id = v_uid
    and created_at > now() - interval '24 hours';

  if v_recent >= 5 then
    raise exception 'too many project requests in the last 24 hours'
      using errcode = 'check_violation';
  end if;

  insert into public.project_requests (
    client_id, freelancer_id, freelancer_email,
    title, brief, budget_min_kurus, budget_max_kurus, listing_id
  )
  values (
    v_uid,
    v_freelancer_id,
    case when v_freelancer_id is null then v_email else '' end,
    v_title,
    btrim(coalesce(p_brief, '')),
    v_budget_min,
    v_budget_max,
    p_listing_id
  )
  returning * into v_request;

  return v_request;
end;
$$;

revoke all on function public.create_project_request(text, text, text, text, bigint, bigint, uuid) from public;
grant execute on function public.create_project_request(text, text, text, text, bigint, bigint, uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Public read API for the listing grid
-- ---------------------------------------------------------------------------

-- One page of published listings with the owner's public card fields and
-- trust counter, so anon clients never need read access to profiles or
-- contracts. Returns public_id, never the profile uuid.
create or replace function public.public_listings(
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
    and (p_category is null or l.category = p_category)
  order by l.created_at desc
  limit least(greatest(coalesce(p_limit, 24), 1), 48)
  offset greatest(coalesce(p_offset, 0), 0);
$$;

revoke all on function public.public_listings(text, int, int) from public;
grant execute on function public.public_listings(text, int, int) to anon, authenticated;

-- Completed-job counter per freelancer. FULFILLED is the only contract state
-- that means the work was finished and accepted; seal-based metrics are
-- deliberately not used (self-sealed rows can be forged). Returns counts only:
-- no contract ids, titles, parties or amounts.
create or replace function public.public_completed_counts(p_public_ids text[])
returns table (public_id text, completed bigint)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.public_id,
    (
      select count(*) from public.contracts c
      where c.freelancer_id = p.id and c.status = 'FULFILLED'
    )
  from public.profiles p
  where p.public_id = any (
    select upper(btrim(x)) from unnest(p_public_ids[1:50]) as x
  );
$$;

revoke all on function public.public_completed_counts(text[]) from public;
grant execute on function public.public_completed_counts(text[]) to anon, authenticated;
