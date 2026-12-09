/**
 * Guards the AGREEMENT migration (20261210000000) by reading the SQL as text,
 * like the profile and listing migration tests. Hosted behaviour is checked by
 * hand when it is applied.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const SQL = readFileSync(
  fileURLToPath(
    new URL("../../../supabase/migrations/20261210000000_agreement_contracts.sql", import.meta.url),
  ),
  "utf8",
)
  .split("\n")
  .map((l) => l.replace(/--.*$/, ""))
  .join("\n");

function body(fn: string): string {
  const start = SQL.indexOf(`function public.${fn}(`);
  expect(start).toBeGreaterThan(-1);
  const end = SQL.indexOf("$$;", start);
  return SQL.slice(start, end);
}

describe("agreement migration", () => {
  it("allows the AGREEMENT product type", () => {
    expect(SQL).toMatch(/product_type in \('QA_ONLY', 'QA_PLUS_ESCROW', 'AGREEMENT'\)/);
  });

  it("never lets used revisions exceed the included ones", () => {
    expect(SQL).toMatch(/revisions_used <= revisions_included/);
    expect(SQL).toMatch(/revisions_used >= 0/);
  });

  it("requires a revision count on every AGREEMENT", () => {
    expect(SQL).toMatch(/product_type <> 'AGREEMENT' or revisions_included is not null/);
  });

  it("lets only the freelancer edit terms, only after a revision request or rejection", () => {
    const fn = body("update_agreement_terms");
    expect(fn).toMatch(/freelancer_id <> v_uid/);
    expect(fn).toMatch(/status not in \('REVISION_REQUESTED', 'REJECTED'\)/);
    expect(fn).toMatch(/product_type <> 'AGREEMENT'/);
    expect(fn).toMatch(/delete from public\.contract_signatures/);
    expect(fn).toMatch(/'PENDING_REVIEW'/);
  });

  it("lets only the client use a revision right, locked against double use", () => {
    const fn = body("use_revision_right");
    expect(fn).toMatch(/for update/);
    expect(fn).toMatch(/client_id is distinct from v_uid/);
    expect(fn).toMatch(/revisions_used >= v_contract\.revisions_included/);
    expect(fn).toMatch(/status <> 'ACTIVE'/);
  });

  it("is callable by signed-in users only", () => {
    expect(SQL).toMatch(/grant execute on function public\.update_agreement_terms\([^)]*\) to authenticated/);
    expect(SQL).toMatch(/grant execute on function public\.use_revision_right\(uuid, text\) to authenticated/);
    expect(SQL).toMatch(/revoke all on function public\.use_revision_right\(uuid, text\) from public, anon/);
  });
});
