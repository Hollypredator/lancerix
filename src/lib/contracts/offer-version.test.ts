import { describe, expect, it } from "vitest";

import { currentSignatures, isStaleOffer } from "@/lib/contracts/offer-version";

describe("isStaleOffer", () => {
  it("accepts a signature for the version the signer saw", () => {
    expect(isStaleOffer("AGREEMENT", "2", 2)).toBe(false);
  });

  it("refuses a signature from a tab that showed older terms", () => {
    expect(isStaleOffer("AGREEMENT", "1", 2)).toBe(true);
  });

  it("refuses an AGREEMENT signature that says nothing about the version", () => {
    expect(isStaleOffer("AGREEMENT", null, 1)).toBe(true);
    expect(isStaleOffer("AGREEMENT", "abc", 1)).toBe(true);
  });

  it("does not apply to older contract types", () => {
    expect(isStaleOffer("QA_ONLY", null, 1)).toBe(false);
  });
});

describe("currentSignatures", () => {
  const sig = (signer_id: string, offer_version: number) => ({ signer_id, offer_version });

  it("keeps only signatures given for the offer version in force", () => {
    const rows = [sig("f", 1), sig("c", 1), sig("f", 2)];
    expect(currentSignatures(rows, 2)).toEqual([sig("f", 2)]);
  });

  it("keeps every signature of a contract that was never re-offered", () => {
    const rows = [sig("f", 1), sig("c", 1)];
    expect(currentSignatures(rows, 1)).toEqual(rows);
  });
});
