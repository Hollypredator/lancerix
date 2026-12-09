import { describe, expect, it } from "vitest";

import { resolveOfferableRequest } from "@/lib/data/offerable-request";
import type { Tables } from "@/lib/supabase/database.types";

const ME = "f0000000-0000-4000-8000-000000000001";
const OTHER = "f0000000-0000-4000-8000-000000000002";

function request(overrides: Partial<Tables<"project_requests">> = {}): Tables<"project_requests"> {
  const base: Partial<Tables<"project_requests">> = {
    id: "r0000000-0000-4000-8000-000000000001",
    client_id: "c0000000-0000-4000-8000-000000000001",
    freelancer_id: ME,
    title: "Web sitesi",
    brief: "Kurumsal bir web sitesine ihtiyacımız var.",
    status: "OPEN",
  };
  return { ...base, ...overrides } as Tables<"project_requests">;
}

describe("resolveOfferableRequest", () => {
  it("returns an open request addressed to this freelancer", () => {
    const r = request();
    expect(resolveOfferableRequest(r, ME)).toBe(r);
  });

  it("refuses a request already answered", () => {
    expect(resolveOfferableRequest(request({ status: "CONVERTED" }), ME)).toBeNull();
    expect(resolveOfferableRequest(request({ status: "DECLINED" }), ME)).toBeNull();
  });

  it("refuses a request addressed to someone else", () => {
    expect(resolveOfferableRequest(request({ freelancer_id: OTHER }), ME)).toBeNull();
  });

  it("refuses a missing request", () => {
    expect(resolveOfferableRequest(null, ME)).toBeNull();
  });
});
