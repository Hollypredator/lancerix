-- Migration: 20261208000000_delivery_seals_lock_down_rls.sql
--
-- Closes a data exposure in delivery_seals.
--
-- Before: delivery_seals_public_select was `using (true)`, so anyone holding the
-- public anon key could `select * from delivery_seals` through PostgREST and
-- read every row, including `access_token`. That token is the only secret
-- behind /verify/[token] (a capability URL), so listing the table defeated it,
-- and also leaked project names, target URLs and criteria of every seal.
--
-- The insert policy (`user_id is null or user_id = auth.uid()`) let anon
-- clients write rows directly, bypassing sealDeliveryAction (and its SSRF
-- probe and hash calculation), including forged `status` and `document_sha256`.
-- The owner update policy let a seal's owner rewrite its own status/hash.
--
-- Every application read and write of this table goes through the
-- service-role client (src/app/teslimat/actions.ts, src/app/verify/[reference]
-- /page.tsx, src/app/(dashboard)/admin/seals/page.tsx), which bypasses RLS, so
-- nothing there depends on the policies dropped here.
--
-- After:
--   * select: the owner (user_id = auth.uid()) or an admin only.
--   * insert: no policy -> only the service role (the server action) can write.
--   * update: admin only (status transitions are server-driven).
--   * public verification keeps working: the server looks the seal up by token
--     with the service role; the token is no longer enumerable.

drop policy if exists delivery_seals_public_select on public.delivery_seals;
drop policy if exists delivery_seals_insert on public.delivery_seals;
drop policy if exists delivery_seals_update on public.delivery_seals;

create policy delivery_seals_select_owner_or_admin on public.delivery_seals
  for select using (
    (user_id is not null and user_id = auth.uid()) or public.is_admin()
  );

create policy delivery_seals_update_admin on public.delivery_seals
  for update using (public.is_admin())
  with check (public.is_admin());

-- The unique index on access_token already serves lookups; this one is
-- redundant with it.
drop index if exists public.delivery_seals_access_token_idx;
