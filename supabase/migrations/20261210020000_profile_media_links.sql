-- Migration: 20261210020000_profile_media_links.sql
--
-- Richer freelancer profiles:
--   * profiles.avatar_path            - profile photo
--   * profiles.cover_path             - wide cover photo on the profile page
--   * profiles.intro_video_id         - YouTube video id; embedded with
--                                       youtube-nocookie, we host no video
--   * profiles.social_links           - Behance, Dribbble, Instagram, LinkedIn ...
--   * profile_references.image_path   - one image per reference project
--   * profile_references.image_frame  - how it is shown: plain, inside a phone
--                                       mockup (mobile app) or a desktop/browser
--                                       mockup (website)
--
-- Every upload is converted to WebP on the server (sharp) before it is
-- stored, so the bucket only accepts image/webp.
--
-- Images live in the public Storage bucket `profile-media` under
-- `<public_id>/<file>`. The folder is the PUBLIC id, never the auth uuid: the
-- URL is shown to strangers, and public reads must not leak uuids.
-- A user can only write into their own folder, and the path columns are
-- checked against the owner's folder so nobody can point at someone else's file.

-- ---------------------------------------------------------------------------
-- Storage bucket + policies
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'profile-media',
  'profile-media',
  true,
  3145728, -- 3 MB (after WebP conversion)
  array['image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.my_public_id()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select public_id from public.profiles where id = auth.uid();
$$;

revoke all on function public.my_public_id() from public, anon;
grant execute on function public.my_public_id() to authenticated;

create policy profile_media_insert_own on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'profile-media'
    and (storage.foldername(name))[1] = public.my_public_id()
  );

create policy profile_media_update_own on storage.objects
  for update to authenticated
  using (
    bucket_id = 'profile-media'
    and (storage.foldername(name))[1] = public.my_public_id()
  )
  with check (
    bucket_id = 'profile-media'
    and (storage.foldername(name))[1] = public.my_public_id()
  );

create policy profile_media_delete_own on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'profile-media'
    and (storage.foldername(name))[1] = public.my_public_id()
  );

-- The owner may read (list/remove needs it); strangers read through the
-- public URL, which does not go through RLS.
create policy profile_media_select_own on storage.objects
  for select to authenticated
  using (
    bucket_id = 'profile-media'
    and (storage.foldername(name))[1] = public.my_public_id()
  );

-- ---------------------------------------------------------------------------
-- Columns
-- ---------------------------------------------------------------------------

-- One social link list item: {"kind": "behance", "url": "https://..."}.
create or replace function public.valid_social_links(p jsonb)
returns boolean
language sql
immutable
as $$
  select jsonb_typeof(p) = 'array'
    and jsonb_array_length(p) <= 8
    and not exists (
      select 1
      from jsonb_array_elements(p) e
      where jsonb_typeof(e) <> 'object'
         or coalesce(e->>'kind', '') not in (
              'behance', 'dribbble', 'instagram', 'linkedin', 'github',
              'youtube', 'x', 'tiktok', 'artstation', 'vimeo', 'other'
            )
         or coalesce(e->>'url', '') !~ '^https://\S+$'
         or length(e->>'url') > 300
    );
$$;

alter table public.profiles
  add column if not exists avatar_path text
    check (avatar_path is null or avatar_path ~ '^[A-Za-z0-9]+/avatar-[a-z0-9-]+\.webp$'),
  add column if not exists cover_path text
    check (cover_path is null or cover_path ~ '^[A-Za-z0-9]+/cover-[a-z0-9-]+\.webp$'),
  add column if not exists intro_video_id text
    check (intro_video_id is null or intro_video_id ~ '^[A-Za-z0-9_-]{11}$'),
  add column if not exists social_links jsonb not null default '[]'::jsonb
    check (public.valid_social_links(social_links));

alter table public.profile_references
  add column if not exists image_path text
    check (image_path is null or image_path ~ '^[A-Za-z0-9]+/ref-[a-z0-9-]+\.webp$'),
  add column if not exists image_frame text not null default 'none'
    check (image_frame in ('none', 'phone', 'desktop'));

-- A stored path must sit in the owner's own folder.
create or replace function public.guard_profile_media_path()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_folder text;
  v_paths text[];
  v_path text;
begin
  if tg_table_name = 'profiles' then
    v_paths := array[new.avatar_path, new.cover_path];
    v_folder := new.public_id;
  else
    v_paths := array[new.image_path];
    select public_id into v_folder from public.profiles where id = new.freelancer_id;
  end if;

  foreach v_path in array v_paths loop
    if v_path is not null and split_part(v_path, '/', 1) is distinct from v_folder then
      raise exception 'media path must be in the owner''s folder'
        using errcode = 'check_violation';
    end if;
  end loop;
  return new;
end;
$$;

create trigger profiles_guard_media_path
  before insert or update of avatar_path, cover_path on public.profiles
  for each row execute function public.guard_profile_media_path();

create trigger profile_references_guard_media_path
  before insert or update of image_path on public.profile_references
  for each row execute function public.guard_profile_media_path();

-- ---------------------------------------------------------------------------
-- Public directory reads, now with avatar, links and reference images.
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
  avatar_path text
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
    p.avatar_path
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
  avatar_path text
)
language sql
stable
security definer
set search_path = public
as $$
  select f.public_id, f.full_name, f.headline, f.bio, f.location, f.services, f.is_pro,
         f.featured, f.reference_count, f.preview_references, f.completed_contracts,
         f.starting_price_kurus, f.avatar_path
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
  intro_video_id text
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
    p.intro_video_id
  from public.profiles p
  where p.public_id = upper(btrim(p_public_id))
    and p.is_listed
    and p.role = 'FREELANCER'
    and p.suspended_at is null;
$$;

revoke all on function public.public_freelancer(text) from public;
grant execute on function public.public_freelancer(text) to anon, authenticated;
