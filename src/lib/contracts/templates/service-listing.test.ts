import { describe, expect, it } from "vitest";

import { parseTryToKurus } from "@/lib/escrow/money";

import {
  TEMPLATE_VERSION,
  buildScopeFromListing,
  contractKindFor,
  kurusToTryInput,
  type ListingPackage,
} from "./service-listing";

const pkg: ListingPackage = {
  title: "5 sayfalık web sitesi",
  category: "SOFTWARE",
  description: "Kurumsal site.",
  priceKurus: 1_250_000,
  deliveryDays: 14,
  revisions: 2,
  includes: ["Tasarım", "Kurulum"],
  excludes: ["Hosting"],
};

describe("kurusToTryInput", () => {
  it("round-trips through parseTryToKurus", () => {
    for (const k of [1, 99, 100, 123_456, 1_250_000, 100_000_000_05]) {
      expect(parseTryToKurus(kurusToTryInput(k))).toBe(k);
    }
  });
  it("rejects negatives and floats", () => {
    expect(() => kurusToTryInput(-1)).toThrow();
    expect(() => kurusToTryInput(1.5)).toThrow();
  });
});

describe("buildScopeFromListing", () => {
  it("copies package terms and the client brief into the text", () => {
    const t = buildScopeFromListing(pkg, "Sitemi yenilemek istiyorum.");
    expect(t).toContain(`[Şablon: ${TEMPLATE_VERSION}]`);
    expect(t).toContain("Sitemi yenilemek istiyorum.");
    expect(t).toContain("- Tasarım");
    expect(t).toContain("- Hosting");
    expect(t).toContain("14 gün");
    expect(t).toContain("2 tur");
    expect(t).toContain("FSEK md. 52");
  });

  it("uses eser wording for deliverables and vekalet for marketing", () => {
    expect(contractKindFor("SOFTWARE")).toBe("ESER");
    expect(contractKindFor("MARKETING")).toBe("VEKALET");
    expect(buildScopeFromListing(pkg, "x".repeat(20))).toContain("TBK md. 470");
    expect(buildScopeFromListing({ ...pkg, category: "MARKETING" }, "x".repeat(20))).toContain(
      "TBK md. 502",
    );
  });
});
