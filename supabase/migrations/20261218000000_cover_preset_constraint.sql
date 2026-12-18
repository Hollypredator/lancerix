-- Ready-made covers could not be saved: 20261211030000 taught the media-path
-- trigger about `preset:<id>` but left the column CHECK from 20261210020000,
-- which only accepts uploaded `<folder>/cover-*.webp` paths. Keep the id list in
-- step with COVER_PRESETS in src/lib/profile-media.ts.

alter table public.profiles
  drop constraint if exists profiles_cover_path_check;

alter table public.profiles
  add constraint profiles_cover_path_check check (
    cover_path is null
    or cover_path ~ '^([A-Za-z0-9]+/cover-[a-z0-9-]+\.webp|preset:(yazilim|kreatif|pazarlama|danismanlik|mimari))$'
  );
