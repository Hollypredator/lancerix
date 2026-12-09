import { describe, expect, it } from "vitest";

import { listingChecklist } from "@/lib/directory/listing-checklist";

const READY = {
  headline: "Frontend geliştirici",
  bio: "Beş yıldır React ve Next.js ile kurumsal siteler geliştiriyorum.",
  services: ["frontend_gelistirme"],
  referenceCount: 1,
  isListed: false,
};

const item = (r: ReturnType<typeof listingChecklist>, key: string) => r.items.find((i) => i.key === key);

describe("listingChecklist", () => {
  it("is ready to list when the four database requirements hold", () => {
    const r = listingChecklist(READY);
    expect(r.readyToList).toBe(true);
    expect(item(r, "listed")?.ok).toBe(false);
  });

  it("needs a bio of at least 20 characters, like the database trigger", () => {
    const r = listingChecklist({ ...READY, bio: "a".repeat(19) });
    expect(item(r, "bio")?.ok).toBe(false);
    expect(r.readyToList).toBe(false);
  });

  it("treats missing services as not done", () => {
    const r = listingChecklist({ ...READY, services: null });
    expect(item(r, "services")?.ok).toBe(false);
    expect(r.readyToList).toBe(false);
  });

  it("needs at least one reference project", () => {
    const r = listingChecklist({ ...READY, referenceCount: 0 });
    expect(item(r, "reference")?.ok).toBe(false);
    expect(r.readyToList).toBe(false);
  });

  it("marks a listed profile as listed", () => {
    expect(item(listingChecklist({ ...READY, isListed: true }), "listed")?.ok).toBe(true);
  });
});
