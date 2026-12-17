/**
 * Guards the freelancer profile migration (20261209020000) by reading the SQL
 * as text, like the listing and boost tests. Hosted behaviour was checked by
 * hand when it was applied (anon directory reads -> [], anon apply/create boost
 * -> 42501, anon profile_references select -> []).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { referenceSchema, profileRequestSchema } from "@/lib/validations/directory";

const SQL = readFileSync(
  fileURLToPath(
    new URL("../../../supabase/migrations/20261209020000_freelancer_profiles.sql", import.meta.url),
  ),
  "utf8",
)
  .split("\n")
  .map((l) => l.replace(/--.*$/, ""))
  .join("\n");

describe("freelancer profile migration", () => {
  it("enables RLS on both new tables", () => {
    expect(SQL).toMatch(/alter table public\.profile_references enable row level security/);
    expect(SQL).toMatch(/alter table public\.profile_boosts enable row level security/);
  });

  it("only service_role may apply a boost", () => {
    expect(SQL).toMatch(
      /revoke all on function public\.apply_profile_boost\(uuid, text\) from public, anon, authenticated/,
    );
    expect(SQL).toMatch(/grant execute on function public\.apply_profile_boost\(uuid, text\) to service_role/);
  });

  it("blocks non-service writes of featured_until", () => {
    expect(SQL).toMatch(/auth\.role\(\)/);
    expect(SQL).toMatch(/featured_until is set by payment only/);
  });

  it("refuses to list an incomplete profile", () => {
    for (const rule of ["headline", "bio", "service", "reference project"]) {
      expect(SQL).toContain(`profile needs`);
      expect(SQL.toLowerCase()).toContain(rule);
    }
  });

  it("limits references to 3 free and 20 Pro", () => {
    expect(SQL).toMatch(/is_pro\(new\.freelancer_id\) then 20 else 3/);
  });

  it("public reads never select email, tckn, iban or the profile uuid column", () => {
    const publicPart = SQL.slice(SQL.indexOf("create or replace function public.public_freelancers"));
    expect(publicPart).not.toMatch(/p\.email|p\.tckn|p\.iban/);
    expect(publicPart).not.toMatch(/returns table \([^)]*\bid uuid/);
  });

  it("anon can read the directory functions only", () => {
    expect(SQL).toMatch(/grant execute on function public\.public_freelancers\(text\[\], int, int\) to anon, authenticated/);
    expect(SQL).toMatch(/revoke all on function public\.create_profile_boost\(\) from public, anon/);
  });
});

describe("reference and request validation", () => {
  it("accepts a minimal reference and nulls empty optionals", () => {
    const r = referenceSchema.parse({ title: "Kurumsal site", description: "", url: "", year: "" });
    expect(r).toEqual({ title: "Kurumsal site", description: null, url: null, year: null });
  });

  it("rejects a non-http link and a silly year", () => {
    expect(referenceSchema.safeParse({ title: "Kurumsal site", description: "", url: "ftp://x", year: "" }).success).toBe(false);
    expect(referenceSchema.safeParse({ title: "Kurumsal site", description: "", url: "", year: "1999" }).success).toBe(false);
  });

  it("requires a real brief on a request", () => {
    expect(profileRequestSchema.safeParse({ publicId: "ABCD1234", title: "Site", brief: "kısa" }).success).toBe(false);
    expect(
      profileRequestSchema.safeParse({
        publicId: "ABCD1234",
        title: "Kurumsal site",
        brief: "Kurumsal web sitemizi yenilemek istiyoruz, beş sayfa.",
      }).success,
    ).toBe(true);
  });
});

describe("starting price", () => {
  it("parses TRY to kurus and treats empty as null", async () => {
    const { startingPriceSchema } = await import("@/lib/validations/directory");
    expect(startingPriceSchema.parse("5.000,00")).toBe(500000);
    expect(startingPriceSchema.parse("")).toBeNull();
    expect(startingPriceSchema.safeParse("abc").success).toBe(false);
    expect(startingPriceSchema.safeParse("0,10").success).toBe(false);
  });
});

describe("indexableServices", () => {
  it("keeps only services offered by at least three freelancers", async () => {
    const { indexableServices } = await import("@/lib/directory/service-pages");
    const p = (...services: string[]) => ({ services });
    expect(indexableServices([p("a", "b"), p("a", "b"), p("a"), p("c", "c", "c")])).toEqual(["a"]);
  });
});

describe("profileJsonLd", () => {
  it("cannot be broken out of its script tag by profile text", async () => {
    const { profileJsonLd } = await import("@/lib/directory/profile-json-ld");
    const out = profileJsonLd({
      origin: "https://x.test", publicId: "AB12", name: "A", headline: null,
      bio: "</script><script>alert(1)</script>", image: null, isAgency: false,
    });
    expect(out).not.toContain("<");
    expect(JSON.parse(out).mainEntity.description).toContain("</script>");
  });
});
