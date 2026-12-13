-- Check for public_brief_candidates (20261214000000_brief_candidates.sql).
-- Run against the hosted project (no Docker here); everything is rolled back.
-- Real listed profiles may share the fixtures' service, so every assertion
-- compares the two fixtures with each other, never absolute positions.
begin;

insert into auth.users (id, email, raw_user_meta_data)
values
  ('00000000-0000-4000-8000-00000000b001', 'brief-a@example.test', '{"full_name":"Brief A"}'),
  ('00000000-0000-4000-8000-00000000b002', 'brief-b@example.test', '{"full_name":"Brief B"}');

insert into public.profile_references (freelancer_id, title, description)
values
  ('00000000-0000-4000-8000-00000000b001', 'Kafe sadakat uygulaması', 'iOS ve Android mobil uygulama'),
  ('00000000-0000-4000-8000-00000000b002', 'Lojistik paneli', 'Depo ve sevkiyat yönetim ekranları');

update public.profiles
set headline = 'Mobil geliştirici',
    bio = 'Küçük işletmeler için uygulamalar geliştiriyorum.',
    services = '{mobil_uygulama}',
    is_listed = true
where id in ('00000000-0000-4000-8000-00000000b001', '00000000-0000-4000-8000-00000000b002');

insert into public.freelancer_memberships (freelancer_id, status, current_period_end)
values ('00000000-0000-4000-8000-00000000b002', 'ACTIVE', now() + interval '30 days');

do $$
declare
  a_id text := (select public_id from public.profiles where id = '00000000-0000-4000-8000-00000000b001');
  b_id text := (select public_id from public.profiles where id = '00000000-0000-4000-8000-00000000b002');
  pos_a int; pos_b int; ref_a text; ref_b text; n int;
begin
  -- 1. a similar reference beats Pro
  select r.pos, r.match_reference into pos_a, ref_a from (
    select c.public_id, c.match_reference, row_number() over () as pos
    from public.public_brief_candidates('{mobil_uygulama}', 'kafemiz için sadakat uygulaması', 48, 0) c
  ) r where r.public_id = a_id;
  select r.pos, r.match_reference into pos_b, ref_b from (
    select c.public_id, c.match_reference, row_number() over () as pos
    from public.public_brief_candidates('{mobil_uygulama}', 'kafemiz için sadakat uygulaması', 48, 0) c
  ) r where r.public_id = b_id;
  if pos_a is null or pos_b is null then raise exception 'fixtures missing: a=% b=%', pos_a, pos_b; end if;
  if pos_a > pos_b then raise exception 'A (similar ref) should precede B (Pro): a=% b=%', pos_a, pos_b; end if;
  if ref_a is distinct from 'Kafe sadakat uygulaması' then raise exception 'A match_reference = %', ref_a; end if;
  if ref_b is not null then raise exception 'B match_reference should be null, got %', ref_b; end if;

  -- 2. stopword-only brief: no error, no similar work, Pro first
  select r.pos, r.match_reference into pos_a, ref_a from (
    select c.public_id, c.match_reference, row_number() over () as pos
    from public.public_brief_candidates('{mobil_uygulama}', 've bir de ile', 48, 0) c
  ) r where r.public_id = a_id;
  select r.pos, r.match_reference into pos_b, ref_b from (
    select c.public_id, c.match_reference, row_number() over () as pos
    from public.public_brief_candidates('{mobil_uygulama}', 've bir de ile', 48, 0) c
  ) r where r.public_id = b_id;
  if ref_a is not null or ref_b is not null then raise exception 'stopword brief produced a match: % / %', ref_a, ref_b; end if;
  if pos_b > pos_a then raise exception 'B (Pro) should precede A on a tie: a=% b=%', pos_a, pos_b; end if;

  -- 3. service filter excludes both
  select count(*) into n
  from public.public_brief_candidates('{logo_tasarim}', 'kafe uygulaması', 48, 0) c
  where c.public_id in (a_id, b_id);
  if n <> 0 then raise exception 'service filter leaked % fixture rows', n; end if;

  -- 4. one shared word is not "similar work" when the brief has 3+ stems
  select c.match_reference into ref_a
  from public.public_brief_candidates('{mobil_uygulama}', 'Kafe için yeni web sitesi istiyoruz', 48, 0) c
  where c.public_id = a_id;
  if ref_a is not null then raise exception 'one shared word produced a match: %', ref_a; end if;

  -- 5. a short brief (2 stems or fewer) needs only one shared stem
  select c.match_reference into ref_b
  from public.public_brief_candidates('{mobil_uygulama}', 'lojistik paneli', 48, 0) c
  where c.public_id = b_id;
  if ref_b is distinct from 'Lojistik paneli' then raise exception 'short brief missed: %', ref_b; end if;

  raise notice 'brief_candidates_check: OK';
end $$;

rollback;
