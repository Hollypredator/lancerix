import { describe, expect, it } from "vitest";

import {
  serviceFromSlug,
  servicePath,
  serviceSlug,
  startingPriceRange,
} from "@/lib/directory/service-pages";
import { SERVICE_CATALOG } from "@/lib/validations/services";

describe("service landing pages", () => {
  it("round-trips every catalog service through its slug", () => {
    for (const group of Object.values(SERVICE_CATALOG)) {
      for (const item of group.items) {
        const slug = serviceSlug(item.value);
        expect(slug).toMatch(/^[a-z0-9-]+$/);
        expect(serviceFromSlug(slug)?.value).toBe(item.value);
      }
    }
  });

  it("builds the public path", () => {
    expect(servicePath("logo_tasarim")).toBe("/freelancerlar/hizmet/logo-tasarim");
  });

  it("rejects unknown or malformed slugs", () => {
    expect(serviceFromSlug("yok-boyle-hizmet")).toBeNull();
    expect(serviceFromSlug("logo_tasarim")).toBeNull();
    expect(serviceFromSlug("../etc")).toBeNull();
    expect(serviceFromSlug("")).toBeNull();
  });

  it("shows a price range only from three or more prices", () => {
    expect(startingPriceRange([100000, null, 250000])).toBeNull();
    expect(startingPriceRange([100000, 250000, 50000, null])).toEqual({
      min: 50000,
      max: 250000,
      count: 3,
    });
  });
});
