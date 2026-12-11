-- Ready-made covers: profiles.cover_path may hold `preset:<id>` (an app asset
-- in public/covers) instead of a Storage path. The media-path guard otherwise
-- insists every stored path sits in the owner's folder, so let exactly the
-- known preset ids through, for the cover only. Keep the list in step with
-- COVER_PRESETS in src/lib/profile-media.ts.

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
    -- The cover is checked below; the avatar always lives in the owner's folder.
    v_paths := array[new.avatar_path];
    v_folder := new.public_id;

    if new.cover_path is not null
       and new.cover_path not in (
         'preset:yazilim', 'preset:kreatif', 'preset:pazarlama',
         'preset:danismanlik', 'preset:mimari'
       )
       and split_part(new.cover_path, '/', 1) is distinct from v_folder then
      raise exception 'media path must be in the owner''s folder'
        using errcode = 'check_violation';
    end if;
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
