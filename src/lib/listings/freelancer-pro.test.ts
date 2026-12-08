/**
 * Guards the Freelancer Pro migration (20261209010000) by reading the SQL as
 * text. What must not regress: Pro is read live (is_pro), owners cannot write
 * their own membership, and the free cap stays 3.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const SQL = readFileSync(
  fileURLToPath(
    new URL("../../../supabase/migrations/20261209010000_freelancer_pro.sql", import.meta.url),
  ),
  "utf8",
)
  .split("\n")
  .map((line) => line.replace(/--.*$/, ""))
  .join("\n");

describe("freelancer pro migration", () => {
  it("gives owners read-only access to their membership", () => {
    expect(SQL).toMatch(/alter table public\.freelancer_memberships enable row level security/);
    expect(SQL).toMatch(/create policy freelancer_memberships_select_owner_or_admin/);
    expect(SQL).not.toMatch(
      /create policy \w+ on public\.freelancer_memberships\s+for (insert|update|delete|all)/,
    );
  });

  it("counts ACTIVE, or CANCELED only while the paid period lasts", () => {
    expect(SQL).toMatch(/m\.status = 'ACTIVE'/);
    expect(SQL).toMatch(/m\.status = 'CANCELED' and m\.current_period_end > now\(\)/);
    expect(SQL).toMatch(/revoke all on function public\.is_pro\(uuid\) from public, anon, authenticated/);
  });

  it("caps live listings at 3 free and 20 Pro using the live check", () => {
    expect(SQL).toMatch(/case when public\.is_pro\(new\.freelancer_id\) then 20 else 3 end/);
  });

  it("lets only a non-Pro freelancer start a membership", () => {
    expect(SQL).toMatch(/only a freelancer can join Pro/);
    expect(SQL).toMatch(/if public\.is_pro\(v_uid\) then\s+raise exception 'already Pro'/);
    expect(SQL).toMatch(/grant execute on function public\.start_freelancer_membership\(\) to authenticated/);
  });

  it("keeps the public reads anon-callable and exposes the Pro flag", () => {
    expect(SQL.match(/freelancer_is_pro boolean/g)?.length).toBe(3);
    expect(SQL).toMatch(/public_listings\(text, int, int\) to anon, authenticated/);
    expect(SQL).toMatch(/order by public\.is_pro\(p\.id\) desc, l\.created_at desc/);
  });
});
