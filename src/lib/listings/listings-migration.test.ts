/**
 * Guards the service_listings migration (20261208010000) the same way
 * src/lib/escrow/schema-mirror.test.ts guards escrow: it reads the SQL as
 * text and asserts the properties that must never silently regress.
 *
 * It does not run Postgres. RLS behaviour against the hosted DB was checked
 * by hand when the migration was applied (anon select -> [], anon insert ->
 * 42501, anon create_project_request -> "not signed in"). What this catches
 * is someone editing a later migration and loosening a rule.
 */
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const MIGRATIONS_DIR = fileURLToPath(new URL("../../../supabase/migrations", import.meta.url));

function stripComments(sql: string): string {
  return sql
    .split("\n")
    .map((line) => line.replace(/--.*$/, ""))
    .join("\n");
}

const LISTINGS_SQL = stripComments(
  readFileSync(`${MIGRATIONS_DIR}/20261208010000_service_listings.sql`, "utf8"),
);

/** Everything after the listing migration, to catch a later loosening. */
const LATER_SQL = readdirSync(MIGRATIONS_DIR)
  .filter((f) => f.endsWith(".sql") && f > "20261208010000_service_listings.sql")
  .sort()
  .map((f) => stripComments(readFileSync(`${MIGRATIONS_DIR}/${f}`, "utf8")))
  .join("\n");

function policy(name: string): string {
  const match = LISTINGS_SQL.match(new RegExp(`create policy ${name}[\\s\\S]*?;`));
  if (!match) throw new Error(`policy ${name} not found`);
  return match[0];
}

describe("service_listings RLS", () => {
  it("enables row level security", () => {
    expect(LISTINGS_SQL).toMatch(/alter table public\.service_listings enable row level security/);
  });

  it("lets everyone read PUBLISHED listings only", () => {
    const p = policy("service_listings_select_published");
    expect(p).toMatch(/for select/);
    expect(p).toMatch(/using \(status = 'PUBLISHED'\)/);
  });

  it("limits drafts to the owner or an admin", () => {
    const p = policy("service_listings_select_owner_or_admin");
    expect(p).toMatch(/freelancer_id = auth\.uid\(\) or public\.is_admin\(\)/);
  });

  it("only a FREELANCER may insert, and only for themselves", () => {
    const p = policy("service_listings_insert_owner");
    expect(p).toMatch(/freelancer_id = auth\.uid\(\)/);
    expect(p).toMatch(/p\.role = 'FREELANCER'/);
  });

  it("pins freelancer_id on update so a listing cannot change owner", () => {
    const p = policy("service_listings_update_owner");
    expect(p).toMatch(/using \(freelancer_id = auth\.uid\(\)\)/);
    expect(p).toMatch(/with check \(freelancer_id = auth\.uid\(\)\)/);
  });

  it("never grants writes to anon or to everyone", () => {
    expect(LISTINGS_SQL).not.toMatch(/for (insert|update|delete)[^;]*using \(true\)/i);
    expect(LISTINGS_SQL).not.toMatch(/with check \(true\)/i);
    expect(LATER_SQL).not.toMatch(/on public\.service_listings[^;]*using \(true\)/i);
  });

  it("caps listing spam: 5 new per 24h, 20 published", () => {
    expect(LISTINGS_SQL).toMatch(/v_recent >= 5/);
    expect(LISTINGS_SQL).toMatch(/v_live >= 20/);
    expect(LISTINGS_SQL).toMatch(/before insert or update on public\.service_listings/);
  });

  it("indexes the public grid by (status, category, created_at desc)", () => {
    expect(LISTINGS_SQL).toMatch(
      /service_listings_grid_idx\s+on public\.service_listings \(status, category, created_at desc\)/,
    );
  });

  it("stores money as integer kurus", () => {
    expect(LISTINGS_SQL).toMatch(/price_kurus bigint not null check \(price_kurus > 0\)/);
  });
});

describe("create_project_request with a listing", () => {
  const fn = LISTINGS_SQL.slice(
    LISTINGS_SQL.indexOf("create or replace function public.create_project_request"),
    LISTINGS_SQL.indexOf("revoke all on function public.create_project_request"),
  );

  it("drops the old six-argument overload so named-arg calls stay unambiguous", () => {
    expect(LISTINGS_SQL).toMatch(
      /drop function if exists public\.create_project_request\(text, text, text, text, bigint, bigint\)/,
    );
  });

  it("adds listing_id as a trailing defaulted parameter", () => {
    expect(fn).toMatch(/p_listing_id uuid default null\s*\)/);
  });

  // Critical regression: the addressed path (by Lancerix ID or email) must
  // keep every rule it had before listings existed.
  it("keeps the addressed path rules intact", () => {
    expect(fn).toMatch(/only a client can open a project request/);
    expect(fn).toMatch(/a request must name one freelancer/);
    expect(fn).toMatch(/name the freelancer by id or by email, not both/);
    expect(fn).toMatch(/no account with that Lancerix ID/);
    expect(fn).toMatch(/that account is not registered as a freelancer/);
    expect(fn).toMatch(/cannot address a request to yourself/);
    expect(fn).toMatch(/v_recent >= 5/);
    expect(fn).toMatch(/too many project requests in the last 24 hours/);
  });

  it("addresses a listing request to the listing owner, never a parameter", () => {
    expect(fn).toMatch(/v_freelancer_id := v_listing\.freelancer_id/);
    expect(fn).toMatch(/a request from a listing is addressed to its owner/);
    expect(fn).toMatch(/where id = p_listing_id and status = 'PUBLISHED'/);
  });

  it("is executable by signed-in users only", () => {
    expect(LISTINGS_SQL).toMatch(
      /grant execute on function public\.create_project_request\(text, text, text, text, bigint, bigint, uuid\) to authenticated/,
    );
    expect(LISTINGS_SQL).not.toMatch(
      /grant execute on function public\.create_project_request[^;]*to[^;]*anon/,
    );
  });
});

describe("public counters", () => {
  const counters = LISTINGS_SQL.slice(
    LISTINGS_SQL.indexOf("create or replace function public.public_completed_counts"),
  );

  it("counts FULFILLED contracts only", () => {
    expect(counters).toMatch(/c\.status = 'FULFILLED'/);
    expect(counters).not.toMatch(/delivery_seals/);
  });

  it("returns counts without contract ids, titles or amounts", () => {
    const returns = counters.match(/returns table \(([^)]*)\)/);
    expect(returns?.[1]).toBeDefined();
    expect(returns?.[1]).toMatch(/public_id text, completed bigint/);
    expect(returns?.[1]).not.toMatch(/contract|amount|price|title/);
  });

  it("the listing grid returns the public id, never the profile uuid", () => {
    const grid = LISTINGS_SQL.slice(
      LISTINGS_SQL.indexOf("create or replace function public.public_listings"),
      LISTINGS_SQL.indexOf("create or replace function public.public_completed_counts"),
    );
    expect(grid).toMatch(/freelancer_public_id text/);
    expect(grid).not.toMatch(/freelancer_id uuid/);
    expect(grid).toMatch(/where l\.status = 'PUBLISHED'/);
  });
});
