-- Migration: 20261209020000_freelancer_profiles.sql
--
-- Correction of the marketplace model (founder, 2026-12-09): freelancers do NOT
-- post priced service listings. A freelancer has a PROFILE with REFERENCE
-- PROJECTS; the client browses profiles, picks one freelancer and asks for a
-- quote ("reverse Fiverr", like picking a UGC creator).
--
--   * profiles.is_listed / listed_at  - opt-in to the public directory. The
--                                       DB refuses to list an incomplete
--                                       profile (headline, bio, one service,
--                                       one reference project).
--   * profile_references              - the portfolio. Free: 3, Pro: 20.
--   * profiles.featured_until         - paid boost, written by the webhook only.
--   * profile_boosts                  - one row per boost purchase attempt.
--   * public_freelancers / public_freelancer / public_featured_freelancers
--                                     - anon-readable directory reads.
--
-- The quote request reuses create_project_request(p_freelancer_public_id => ..),
-- which already addresses exactly one freelancer. service_listings and its
-- code stay in place but are no longer part of the product.

-- ---------------------------------------------------------------------------
-- profile_references
-- ---------------------------------------------------------------------------

create table if not exists public.profile_references (
  id uuid primary key default gen_random_uuid(),
  freelancer_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (length(btrim(title)) between 3 and 120),
  description text check (description is null or length(description) <= 800),
  url text check (url is null or url ~ '^https?://\S+$'),
  year int check (year is null or year between 2000 and 2100),
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists profile_references_owner_idx
  on public.profile_references (freelancer_id, sort, created_at);

alter table public.profile_references enable row level security;

-- Public reads go through the security-definer functions below, which only
-- expose references of LISTED profiles. Direct reads: owner and admin.
create policy profile_references_select_owner_or_admin on public.profile_references
  for select using (freelancer_id = auth.uid() or public.is_admin());

create policy profile_references_insert_owner on public.profile_references
  for insert with check (
    freelancer_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'FREELANCER'
    )
  );

create policy profile_references_update_owner on public.profile_references
  for update using (freelancer_id = auth.uid())
  with check (freelancer_id = auth.uid());

create policy profile_references_delete_owner on public.profile_references
  for delete using (freelancer_id = auth.uid() or public.is_admin());

-- Free accounts keep 3 reference projects, Pro keeps 20.
create or replace function public.enforce_reference_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int;
  v_cap int := case when public.is_pro(new.freelancer_id) then 20 else 3 end;
begin
  select count(*) into v_count
  from public.profile_references
  where freelancer_id = new.freelancer_id;
  if v_count >= v_cap then
    raise exception 'reference project limit reached'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger profile_references_limit
  before insert on public.profile_references
  for each row execute function public.enforce_reference_limit();

-- Deleting the last reference takes a profile out of the directory: a listed
-- profile must always have at least one.
create or replace function public.unlist_when_no_references()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.profile_references where freelancer_id = old.freelancer_id
  ) then
    update public.profiles
    set is_listed = false
    where id = old.freelancer_id and is_listed;
  end if;
  return old;
end;
$$;

create trigger profile_references_unlist
  after delete on public.profile_references
  for each row execute function public.unlist_when_no_references();

-- ---------------------------------------------------------------------------
-- profiles: directory opt-in + featured window + guards
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column if not exists is_listed boolean not null default false,
  add column if not exists listed_at timestamptz,
  add column if not exists featured_until timestamptz;

create index if not exists profiles_directory_idx
  on public.profiles (listed_at desc)
  where is_listed;

create or replace function public.guard_profile_directory()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- featured_until is what a boost sells: payment (service_role) only.
  if coalesce(auth.role(), '') <> 'service_role'
     and new.featured_until is distinct from old.featured_until then
    raise exception 'featured_until is set by payment only'
      using errcode = 'insufficient_privilege';
  end if;

  if new.is_listed and not old.is_listed then
    if new.role is distinct from 'FREELANCER' then
      raise exception 'only a freelancer can be listed' using errcode = 'check_violation';
    end if;
    if new.suspended_at is not null then
      raise exception 'suspended account' using errcode = 'check_violation';
    end if;
    if coalesce(length(btrim(new.headline)), 0) < 2 then
      raise exception 'profile needs a headline' using errcode = 'check_violation';
    end if;
    if coalesce(length(btrim(new.bio)), 0) < 20 then
      raise exception 'profile needs a bio of at least 20 characters' using errcode = 'check_violation';
    end if;
    if coalesce(cardinality(new.services), 0) < 1 then
      raise exception 'profile needs at least one service' using errcode = 'check_violation';
    end if;
    if not exists (
      select 1 from public.profile_references where freelancer_id = new.id
    ) then
      raise exception 'profile needs at least one reference project' using errcode = 'check_violation';
    end if;
    new.listed_at := now();
  elsif not new.is_listed then
    new.listed_at := null;
  end if;

  return new;
end;
$$;

create trigger profiles_guard_directory
  before update on public.profiles
  for each row execute function public.guard_profile_directory();

-- ---------------------------------------------------------------------------
-- profile_boosts (one-time "Öne çıkar", 7 days, on the PROFILE)
-- ---------------------------------------------------------------------------

create table if not exists public.profile_boosts (
  id uuid primary key default gen_random_uuid(),
  freelancer_id uuid not null references public.profiles(id) on delete cascade,
  days int not null default 7 check (days between 1 and 30),
  payment_status text not null default 'PENDING' check (payment_status in ('PENDING', 'PAID')),
  provider_reference text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists profile_boosts_owner_idx
  on public.profile_boosts (freelancer_id, created_at desc);

alter table public.profile_boosts enable row level security;

create policy profile_boosts_select_owner_or_admin on public.profile_boosts
  for select using (freelancer_id = auth.uid() or public.is_admin());

create or replace function public.create_profile_boost()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.profiles%rowtype;
  v_featured int;
  v_recent int;
  v_id uuid;
  c_slots constant int := 12;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = 'insufficient_privilege';
  end if;

  select * into v_profile from public.profiles where id = v_uid;
  if not found or v_profile.role <> 'FREELANCER' then
    raise exception 'not a freelancer' using errcode = 'insufficient_privilege';
  end if;
  if not v_profile.is_listed then
    raise exception 'only a listed profile can be boosted' using errcode = 'check_violation';
  end if;

  -- Soft cap on simultaneous featured profiles. Extending a profile that
  -- already holds a slot is always allowed.
  if v_profile.featured_until is null or v_profile.featured_until <= now() then
    select count(*) into v_featured
    from public.profiles
    where is_listed and featured_until > now();
    if v_featured >= c_slots then
      raise exception 'no featured slots left' using errcode = 'check_violation';
    end if;
  end if;

  select count(*) into v_recent
  from public.profile_boosts
  where freelancer_id = v_uid and created_at > now() - interval '24 hours';
  if v_recent >= 10 then
    raise exception 'too many boost attempts' using errcode = 'check_violation';
  end if;

  insert into public.profile_boosts (freelancer_id) values (v_uid) returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.create_profile_boost() from public, anon;
grant execute on function public.create_profile_boost() to authenticated;

create or replace function public.apply_profile_boost(p_boost_id uuid, p_provider_reference text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_freelancer_id uuid;
  v_days int;
begin
  update public.profile_boosts
  set payment_status = 'PAID', provider_reference = p_provider_reference, paid_at = now()
  where id = p_boost_id and payment_status = 'PENDING'
  returning freelancer_id, days into v_freelancer_id, v_days;

  if not found then
    return false;
  end if;

  update public.profiles
  set featured_until = greatest(coalesce(featured_until, now()), now()) + make_interval(days => v_days)
  where id = v_freelancer_id;

  return true;
end;
$$;

revoke all on function public.apply_profile_boost(uuid, text) from public, anon, authenticated;
grant execute on function public.apply_profile_boost(uuid, text) to service_role;

-- ---------------------------------------------------------------------------
-- Public directory reads. Named columns only: no email, tckn, iban or uuid.
-- ---------------------------------------------------------------------------

create or replace function public.public_freelancers(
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
  completed_contracts bigint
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
    (select count(*) from public.contracts c where c.freelancer_id = p.id and c.status = 'FULFILLED')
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

create or replace function public.public_featured_freelancers(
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
  completed_contracts bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select f.public_id, f.full_name, f.headline, f.bio, f.location, f.services, f.is_pro,
         f.featured, f.reference_count, f.preview_references, f.completed_contracts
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

create or replace function public.public_freelancer(p_public_id text)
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
  project_references jsonb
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
    ), '[]'::jsonb)
  from public.profiles p
  where p.public_id = upper(btrim(p_public_id))
    and p.is_listed
    and p.role = 'FREELANCER'
    and p.suspended_at is null;
$$;

revoke all on function public.public_freelancer(text) from public;
grant execute on function public.public_freelancer(text) to anon, authenticated;
