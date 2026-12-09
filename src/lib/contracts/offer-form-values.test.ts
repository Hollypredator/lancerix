import { describe, expect, it } from "vitest";

import { offerFormValues, type OfferFormValues } from "@/lib/contracts/offer-form-values";

const FALLBACK: OfferFormValues = {
  title: "Talep başlığı",
  scopeOfWork: "Talep metni",
  projectCategory: "OTHER",
  amount: "",
  dueDate: "",
  revisionsIncluded: 2,
  paymentNote: "",
};

function form(entries: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) fd.set(k, v);
  return fd;
}

describe("offerFormValues", () => {
  it("keeps what the freelancer typed so a refused submit does not wipe the form", () => {
    const values = offerFormValues(
      form({
        title: "Kurumsal site",
        scopeOfWork: "Beş sayfa",
        projectCategory: "SOFTWARE",
        amount: "12.500,50",
        dueDate: "2026-12-01",
        revisionsIncluded: "3",
        paymentNote: "%50 başta",
      }),
      FALLBACK,
    );
    expect(values).toEqual({
      title: "Kurumsal site",
      scopeOfWork: "Beş sayfa",
      projectCategory: "SOFTWARE",
      amount: "12.500,50",
      dueDate: "2026-12-01",
      revisionsIncluded: 3,
      paymentNote: "%50 başta",
    });
  });

  it("falls back for a missing field or an unknown category", () => {
    const values = offerFormValues(form({ title: "X", projectCategory: "NOPE", revisionsIncluded: "" }), FALLBACK);
    expect(values.projectCategory).toBe("OTHER");
    expect(values.revisionsIncluded).toBe(2);
    expect(values.scopeOfWork).toBe("Talep metni");
  });
});
