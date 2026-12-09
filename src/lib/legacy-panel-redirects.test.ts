import { describe, expect, it } from "vitest";

import { LEGACY_PANEL_REDIRECTS } from "@/lib/legacy-panel-redirects";

describe("legacy panel redirects", () => {
  it("sends every out-of-scope freelancer page to the freelancer overview", () => {
    for (const path of ["earnings", "invoices", "settings", "listings"]) {
      expect(LEGACY_PANEL_REDIRECTS).toContainEqual({
        source: `/freelancer/${path}`,
        destination: "/freelancer",
        permanent: true,
      });
    }
  });

  it("sends every out-of-scope client page to the client overview", () => {
    for (const path of ["approvals", "company", "invoices"]) {
      expect(LEGACY_PANEL_REDIRECTS).toContainEqual({
        source: `/client/${path}`,
        destination: "/client",
        permanent: true,
      });
    }
  });

  it("leaves the pages still in the panels alone", () => {
    const sources = LEGACY_PANEL_REDIRECTS.map((r) => r.source);
    for (const kept of ["/freelancer/profile", "/freelancer/requests", "/freelancer/contracts", "/freelancer/pro", "/client/requests", "/client/contracts"]) {
      expect(sources).not.toContain(kept);
    }
  });
});
