import { describe, expect, it } from "vitest";

import { listingRequestSchema, listingSchema } from "@/lib/validations/listing";

const valid = {
  title: "5 sayfalık web sitesi",
  category: "SOFTWARE",
  description: "Kurumsal web sitesi, tasarım ve kurulum dahil.",
  price: "12.500,00",
  deliveryDays: "14",
  revisions: "2",
  includes: "Tasarım\n\n Kurulum \n",
  excludes: "Hosting",
};

describe("listingSchema", () => {
  it("parses money to integer kurus and splits bullet lines", () => {
    const r = listingSchema.parse(valid);
    expect(r.price).toBe(1_250_000);
    expect(r.includes).toEqual(["Tasarım", "Kurulum"]);
    expect(r.deliveryDays).toBe(14);
    expect(r.publish).toBe(false);
  });

  it("rejects zero or malformed price", () => {
    expect(listingSchema.safeParse({ ...valid, price: "0" }).success).toBe(false);
    expect(listingSchema.safeParse({ ...valid, price: "abc" }).success).toBe(false);
  });

  it("rejects unknown category and out-of-range delivery", () => {
    expect(listingSchema.safeParse({ ...valid, category: "CRYPTO" }).success).toBe(false);
    expect(listingSchema.safeParse({ ...valid, deliveryDays: "0" }).success).toBe(false);
    expect(listingSchema.safeParse({ ...valid, deliveryDays: "181" }).success).toBe(false);
  });

  it("caps bullets at 20", () => {
    const many = Array.from({ length: 21 }, (_, i) => `madde ${i}`).join("\n");
    expect(listingSchema.safeParse({ ...valid, includes: many }).success).toBe(false);
  });
});

describe("listingRequestSchema", () => {
  it("takes only a listing id and a brief, never a freelancer", () => {
    const r = listingRequestSchema.parse({
      listingId: "6f9619ff-8b86-4011-b42d-00c04fc964ff",
      brief: "Kurumsal sitem için teklif istiyorum, takvim 1 ay.",
      freelancerId: "evil",
    });
    expect(Object.keys(r).sort()).toEqual(["brief", "listingId"]);
  });

  it("rejects a non-uuid listing and a too-short brief", () => {
    expect(listingRequestSchema.safeParse({ listingId: "x", brief: "y".repeat(30) }).success).toBe(false);
    expect(
      listingRequestSchema.safeParse({ listingId: "6f9619ff-8b86-4011-b42d-00c04fc964ff", brief: "kısa" }).success,
    ).toBe(false);
  });
});
