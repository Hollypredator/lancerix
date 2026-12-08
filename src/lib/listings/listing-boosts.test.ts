/**
 * Guards the listing boost migration (20261209000000) by reading the SQL as
 * text, same approach as listings-migration.test.ts. The property that must
 * never regress: featured_until is the thing being sold, so only the payment
 * webhook (service_role) may write it.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const SQL = readFileSync(
  fileURLToPath(
    new URL("../../../supabase/migrations/20261209000000_listing_boosts.sql", import.meta.url),
  ),
  "utf8",
)
  .split("\n")
  .map((line) => line.replace(/--.*$/, ""))
  .join("\n");

describe("listing boosts migration", () => {
  it("blocks any non-service_role write to featured_until", () => {
    expect(SQL).toMatch(/create trigger service_listings_guard_featured[\s\S]*?before insert or update/);
    expect(SQL).toMatch(/auth\.role\(\), ''\) = 'service_role'/);
    expect(SQL).toMatch(/new\.featured_until is distinct from old\.featured_until/);
  });

  it("gives owners no write policy on listing_boosts", () => {
    expect(SQL).toMatch(/alter table public\.listing_boosts enable row level security/);
    expect(SQL).not.toMatch(/create policy \w+ on public\.listing_boosts\s+for (insert|update|delete|all)/);
  });

  it("reserves a boost only for the owner of a PUBLISHED listing, with a slot cap", () => {
    expect(SQL).toMatch(/v_listing\.freelancer_id <> v_uid/);
    expect(SQL).toMatch(/v_listing\.status <> 'PUBLISHED'/);
    expect(SQL).toMatch(/c_slots constant int := 6/);
    expect(SQL).toMatch(/grant execute on function public\.create_listing_boost\(uuid\) to authenticated/);
    expect(SQL).toMatch(/revoke all on function public\.create_listing_boost\(uuid\) from public, anon/);
  });

  it("applies a payment once and only for service_role", () => {
    expect(SQL).toMatch(/where id = p_boost_id and payment_status = 'PENDING'/);
    expect(SQL).toMatch(
      /revoke all on function public\.apply_listing_boost\(uuid, text\) from public, anon, authenticated/,
    );
    expect(SQL).toMatch(/grant execute on function public\.apply_listing_boost\(uuid, text\) to service_role/);
  });

  it("only exposes PUBLISHED listings inside an active window to anon", () => {
    expect(SQL).toMatch(/l\.status = 'PUBLISHED'\s+and l\.featured_until > now\(\)/);
    expect(SQL).toMatch(/public_featured_listings\(text, int\) to anon, authenticated/);
  });
});
