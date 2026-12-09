/**
 * Guards 20261210010000_agreement_hardening.sql, the fixes from the final
 * branch review:
 *  - contract_signatures is append-only (forbid_mutation trigger), so new
 *    terms bump an offer_version instead of deleting signatures;
 *  - an AGREEMENT is created only through create_agreement_offer (request
 *    check + insert + link in one transaction), never by a direct insert or
 *    draft update.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const SQL = readFileSync(
  fileURLToPath(
    new URL("../../../supabase/migrations/20261210010000_agreement_hardening.sql", import.meta.url),
  ),
  "utf8",
)
  .split("\n")
  .map((l) => l.replace(/--.*$/, ""))
  .join("\n");

function body(fn: string): string {
  const start = SQL.indexOf(`function public.${fn}(`);
  expect(start).toBeGreaterThan(-1);
  return SQL.slice(start, SQL.indexOf("$$;", start));
}

describe("agreement hardening migration", () => {
  it("versions signatures instead of deleting them", () => {
    expect(SQL).toMatch(/add column if not exists offer_version integer not null default 1/);
    expect(SQL).toMatch(/unique \(contract_id, party, offer_version\)/);
    const update = body("update_agreement_terms");
    expect(update).not.toMatch(/delete from public\.contract_signatures/);
    expect(update).toMatch(/offer_version = offer_version \+ 1/);
  });

  it("signs and counts only the current terms version", () => {
    const sign = body("sign_contract");
    expect(sign).toMatch(/offer_version\)\s*values[\s\S]*v_contract\.offer_version/);
    expect(sign).toMatch(/and offer_version = v_contract\.offer_version/);
    expect(sign).toMatch(/on conflict \(contract_id, party, offer_version\) do nothing/);
  });

  it("keeps the QA_ONLY signing gate", () => {
    expect(body("sign_contract")).toMatch(/product_type = 'QA_ONLY'/);
  });

  it("creates an offer only from an open request addressed to the caller, in one transaction", () => {
    const fn = body("create_agreement_offer");
    expect(fn).toMatch(/from public\.project_requests where id = p_request_id for update/);
    expect(fn).toMatch(/v_request\.freelancer_id is distinct from v_uid/);
    expect(fn).toMatch(/v_request\.status <> 'OPEN'/);
    expect(fn).toMatch(/current_user_role\(\) <> 'FREELANCER'/);
    expect(fn).toMatch(/client_id[\s\S]*v_request\.client_id/);
    expect(fn).toMatch(/set status = 'CONVERTED'/);
    expect(fn).toMatch(/'DRAFT'/);
  });

  it("refuses AGREEMENT rows through direct insert and draft update", () => {
    expect(SQL).toMatch(/create policy contracts_insert_freelancer[\s\S]*product_type <> 'AGREEMENT'/);
    expect(SQL).toMatch(/create policy contracts_update_draft[\s\S]*product_type <> 'AGREEMENT'/);
  });

  it("lets only signed-in users call the offer function", () => {
    expect(SQL).toMatch(/revoke all on function public\.create_agreement_offer\([^)]*\) from public, anon/);
    expect(SQL).toMatch(/grant execute on function public\.create_agreement_offer\([^)]*\) to authenticated/);
  });
});
