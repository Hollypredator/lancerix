-- Fixes from the final review of the AGREEMENT branch (2026-12-09).
--
-- 1. contract_signatures is append-only (contract_signatures_immutable ->
--    forbid_mutation), even inside security definer functions, so
--    update_agreement_terms could never delete earlier signatures: as soon as
--    either side had signed, an offer could not be edited and the contract was
--    stuck. New terms now bump contracts.offer_version; a signature belongs to
--    the version it was given for, and only signatures of the current version
--    count. Old signatures stay as the record of what was signed before.
--    (contract_signatures.terms_version already exists: it is the Lancerix
--    terms-of-service version, unrelated, hence the different name.)
--
-- 2. The contracts insert/update-draft policies let a freelancer write an
--    AGREEMENT row directly: any status, any client_id, silent edits of a
--    draft. An AGREEMENT is now created only by create_agreement_offer, which
--    checks the request, inserts and links it in one transaction (this also
--    removes the orphan offer two parallel submits could leave behind).

-- 1. Offer versions --------------------------------------------------------

alter table public.contracts
  add column if not exists offer_version integer not null default 1;

alter table public.contract_signatures
  add column if not exists offer_version integer not null default 1;

-- Drop the old one-signature-per-party unique, whatever it was named.
do $$
declare
  v_name text;
begin
  for v_name in
    select c.conname
    from pg_constraint c
    where c.conrelid = 'public.contract_signatures'::regclass
      and c.contype = 'u'
      and (
        select array_agg(a.attname::text order by a.attname)
        from unnest(c.conkey) k join pg_attribute a
          on a.attrelid = c.conrelid and a.attnum = k
      ) = array['contract_id', 'party']
  loop
    execute format('alter table public.contract_signatures drop constraint %I', v_name);
  end loop;
end;
$$;

alter table public.contract_signatures
  add constraint contract_signatures_contract_party_version_key
    unique (contract_id, party, offer_version);

create or replace function public.sign_contract(
  p_contract_id uuid,
  p_document_sha256 text,
  p_ip inet,
  p_user_agent text,
  p_terms_version text default null
)
returns public.contracts
language plpgsql
security definer
set search_path = public
as $$
declare
  v_contract public.contracts;
  v_party public.contract_party;
  v_uid uuid := auth.uid();
  v_signatures integer;
  v_criteria_count integer;
begin
  select * into v_contract from public.contracts where id = p_contract_id for update;
  if not found then
    raise exception 'contract % not found', p_contract_id using errcode = 'no_data_found';
  end if;

  if v_contract.freelancer_id = v_uid then
    v_party := 'FREELANCER';
  elsif v_contract.client_id = v_uid then
    v_party := 'CLIENT';
  else
    raise exception 'not a party to contract %', p_contract_id
      using errcode = 'insufficient_privilege';
  end if;

  if v_contract.status not in ('DRAFT', 'PENDING_SIGNATURES', 'PENDING_REVIEW') then
    raise exception 'contract % is no longer open for signature', p_contract_id
      using errcode = 'check_violation';
  end if;

  if v_contract.product_type = 'QA_ONLY' then
    select count(*) into v_criteria_count
    from public.acceptance_criteria
    where contract_id = p_contract_id;

    if v_criteria_count = 0 then
      raise exception 'contract % has no acceptance criteria yet -- the client has to set these before either party can sign', p_contract_id
        using errcode = 'check_violation';
    end if;

    if v_contract.qa_tier is null then
      raise exception 'contract % has no QA tier selected yet -- the client has to choose one before either party can sign', p_contract_id
        using errcode = 'check_violation';
    end if;
  end if;

  insert into public.contract_signatures
    (contract_id, party, signer_id, document_sha256, ip_address, user_agent, terms_version, offer_version)
  values
    (p_contract_id, v_party, v_uid, p_document_sha256, p_ip, p_user_agent, p_terms_version, v_contract.offer_version)
  on conflict (contract_id, party, offer_version) do nothing;

  select count(*) into v_signatures
  from public.contract_signatures
  where contract_id = p_contract_id
    and party in ('FREELANCER', 'CLIENT')
    and offer_version = v_contract.offer_version;

  update public.contracts
  set status = (case when v_signatures >= 2 then 'ACTIVE' else 'PENDING_SIGNATURES' end)
        ::public.contract_status,
      document_sha256 = coalesce(document_sha256, p_document_sha256)
  where id = p_contract_id
  returning * into v_contract;

  return v_contract;
end;
$$;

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
      offer_version = offer_version + 1,
      status = 'PENDING_REVIEW'
  where id = p_contract_id
  returning * into v_contract;

  return v_contract;
end;
$$;

-- 2. One way to create an offer --------------------------------------------

create or replace function public.create_agreement_offer(
  p_request_id uuid,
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
  v_request public.project_requests;
  v_contract public.contracts;
begin
  if v_uid is null or public.current_user_role() <> 'FREELANCER' then
    raise exception 'only a freelancer can send an offer' using errcode = 'insufficient_privilege';
  end if;

  if exists (select 1 from public.profiles where id = v_uid and suspended_at is not null) then
    raise exception 'suspended accounts cannot send offers' using errcode = 'insufficient_privilege';
  end if;

  -- Locked so two parallel submits cannot both pass the OPEN check.
  select * into v_request from public.project_requests where id = p_request_id for update;
  if not found then
    raise exception 'request % not found', p_request_id using errcode = 'no_data_found';
  end if;

  if v_request.freelancer_id is distinct from v_uid then
    raise exception 'this request is addressed to someone else' using errcode = 'insufficient_privilege';
  end if;

  if v_request.status <> 'OPEN' then
    raise exception 'this request has already been answered' using errcode = 'check_violation';
  end if;

  if p_amount_kurus is null or p_amount_kurus <= 0 then
    raise exception 'amount must be positive' using errcode = 'check_violation';
  end if;

  insert into public.contracts (
    reference, title, scope_of_work, client_id, client_email, freelancer_id, company_id,
    product_type, project_category, project_amount_kurus, due_date, payment_note,
    revisions_included, status
  ) values (
    'LX-' || upper(substr(md5(gen_random_uuid()::text), 1, 10)),
    p_title,
    p_scope,
    v_request.client_id,
    '',
    v_uid,
    null,
    'AGREEMENT',
    p_project_category,
    p_amount_kurus,
    p_due_date,
    nullif(btrim(coalesce(p_payment_note, '')), ''),
    p_revisions_included,
    'DRAFT'
  )
  returning * into v_contract;

  update public.project_requests
  set status = 'CONVERTED', contract_id = v_contract.id, decided_at = now()
  where id = p_request_id;

  return v_contract;
end;
$$;

revoke all on function public.create_agreement_offer(uuid, text, text, bigint, public.project_category, date, text, smallint) from public, anon;
grant execute on function public.create_agreement_offer(uuid, text, text, bigint, public.project_category, date, text, smallint) to authenticated;

drop policy if exists contracts_insert_freelancer on public.contracts;
create policy contracts_insert_freelancer on public.contracts
  for insert with check (
    freelancer_id = auth.uid()
    and product_type <> 'AGREEMENT'
    and public.current_user_role() = 'FREELANCER'
    and not exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.suspended_at is not null
    )
    and (
      client_id is null
      or not exists (
        select 1 from public.profiles p
        where p.id = client_id and p.suspended_at is not null
      )
    )
  );

drop policy if exists contracts_update_draft on public.contracts;
create policy contracts_update_draft on public.contracts
  for update using (freelancer_id = auth.uid() and status = 'DRAFT' and product_type <> 'AGREEMENT')
  with check (freelancer_id = auth.uid() and product_type <> 'AGREEMENT');
