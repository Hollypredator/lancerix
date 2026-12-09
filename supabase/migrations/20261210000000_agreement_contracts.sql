-- AGREEMENT: the marketplace contract (docs/superpowers/specs/2026-12-09-panel-redesign-design.md).
--
-- Payment happens outside the platform and Lancerix takes no fee, so an
-- AGREEMENT carries only the terms both parties sign: scope, total price, due
-- date, included revisions and a free-text payment note. It creates no
-- milestones, criteria, phases or QA rows. sign_contract() already applies its
-- criteria/QA-tier gate to QA_ONLY only, so it needs no change.
--
-- Additive only: existing QA_ONLY / QA_PLUS_ESCROW contracts are untouched.

alter table public.contracts drop constraint if exists contracts_product_type_check;
alter table public.contracts
  add constraint contracts_product_type_check
    check (product_type in ('QA_ONLY', 'QA_PLUS_ESCROW', 'AGREEMENT'));

alter table public.contracts
  add column if not exists due_date date,
  add column if not exists payment_note text
    check (payment_note is null or length(payment_note) <= 1000),
  add column if not exists revisions_included smallint
    check (revisions_included is null or revisions_included between 0 and 10),
  add column if not exists revisions_used smallint not null default 0;

alter table public.contracts
  add constraint contracts_revisions_used_bounds
    check (revisions_used >= 0 and (revisions_included is null or revisions_used <= revisions_included)),
  add constraint contracts_agreement_has_revisions
    check (product_type <> 'AGREEMENT' or revisions_included is not null);

-- The freelancer answers a revision request (or a rejection) by changing the
-- terms. RLS lets a freelancer edit only a DRAFT contract, so this goes
-- through a definer function that re-checks who and when. New terms mean a new
-- document: earlier signatures are cleared and the client reviews again.
create or replace function public.update_agreement_terms(
  p_contract_id uuid,
  p_title text,
  p_scope text,
  p_amount_kurus bigint,
  p_project_category public.project_category,
  p_due_date date,
  p_payment_note text,
  p_revisions_included smallint
)
returns public.contracts
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_contract public.contracts;
begin
  select * into v_contract from public.contracts where id = p_contract_id for update;
  if not found then
    raise exception 'contract % not found', p_contract_id using errcode = 'no_data_found';
  end if;

  if v_contract.freelancer_id <> v_uid or v_uid is null then
    raise exception 'only the freelancer can change these terms'
      using errcode = 'insufficient_privilege';
  end if;

  if v_contract.product_type <> 'AGREEMENT' then
    raise exception 'contract % is not an agreement', p_contract_id
      using errcode = 'check_violation';
  end if;

  if v_contract.status not in ('REVISION_REQUESTED', 'REJECTED') then
    raise exception 'terms can only change after a revision request or a rejection'
      using errcode = 'check_violation';
  end if;

  if p_amount_kurus is null or p_amount_kurus <= 0 then
    raise exception 'amount must be positive' using errcode = 'check_violation';
  end if;

  delete from public.contract_signatures where contract_id = p_contract_id;

  update public.contracts
  set title = p_title,
      scope_of_work = p_scope,
      project_amount_kurus = p_amount_kurus,
      project_category = p_project_category,
      due_date = p_due_date,
      payment_note = nullif(btrim(coalesce(p_payment_note, '')), ''),
      revisions_included = p_revisions_included,
      rejection_reason = null,
      revision_note = null,
      document_sha256 = null,
      status = 'PENDING_REVIEW'
  where id = p_contract_id
  returning * into v_contract;

  return v_contract;
end;
$$;

revoke all on function public.update_agreement_terms(uuid, text, text, bigint, public.project_category, date, text, smallint) from public, anon;
grant execute on function public.update_agreement_terms(uuid, text, text, bigint, public.project_category, date, text, smallint) to authenticated;

-- After signing, the client spends one of the included revisions. The row is
-- locked so two tabs (or a double click) cannot spend the same last right;
-- the table check is the backstop. The request itself is recorded as a
-- contract message so both sides see it in the thread.
create or replace function public.use_revision_right(
  p_contract_id uuid,
  p_note text
)
returns public.contracts
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_contract public.contracts;
  v_note text := btrim(coalesce(p_note, ''));
begin
  select * into v_contract from public.contracts where id = p_contract_id for update;
  if not found then
    raise exception 'contract % not found', p_contract_id using errcode = 'no_data_found';
  end if;

  if v_contract.client_id is distinct from v_uid or v_uid is null then
    raise exception 'only the client can use a revision right'
      using errcode = 'insufficient_privilege';
  end if;

  if v_contract.product_type <> 'AGREEMENT' then
    raise exception 'contract % is not an agreement', p_contract_id
      using errcode = 'check_violation';
  end if;

  if v_contract.status <> 'ACTIVE' then
    raise exception 'revision rights apply to a signed agreement'
      using errcode = 'check_violation';
  end if;

  if v_contract.revisions_used >= v_contract.revisions_included then
    raise exception 'no included revisions left' using errcode = 'check_violation';
  end if;

  if length(v_note) < 5 or length(v_note) > 1000 then
    raise exception 'revision note must be 5 to 1000 characters' using errcode = 'check_violation';
  end if;

  update public.contracts
  set revisions_used = revisions_used + 1
  where id = p_contract_id
  returning * into v_contract;

  insert into public.contract_messages (contract_id, sender_id, body)
  values (
    p_contract_id,
    v_uid,
    'Revizyon isteği (' || v_contract.revisions_used || '/' || v_contract.revisions_included || '): ' || v_note
  );

  return v_contract;
end;
$$;

revoke all on function public.use_revision_right(uuid, text) from public, anon;
grant execute on function public.use_revision_right(uuid, text) to authenticated;
