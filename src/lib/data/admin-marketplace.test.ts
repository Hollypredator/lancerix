import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

import { isProState, proState } from "@/lib/data/admin-marketplace";

const NOW = Date.parse("2026-12-10T12:00:00Z");
const m = (status: string, end: string | null) => ({
  status,
  currentPeriodEnd: end,
  canceledAt: null,
  createdAt: "2026-11-01T00:00:00Z",
});

describe("proState (mirrors is_pro())", () => {
  it("ACTIVE is Pro", () => {
    expect(proState(m("ACTIVE", "2027-01-10T00:00:00Z"), NOW)).toBe("active");
  });

  it("CANCELED stays Pro until the paid period ends", () => {
    expect(proState(m("CANCELED", "2026-12-20T00:00:00Z"), NOW)).toBe("ending");
    expect(proState(m("CANCELED", "2026-12-01T00:00:00Z"), NOW)).toBe("ended");
    expect(proState(m("CANCELED", null), NOW)).toBe("ended");
  });

  it("past due, pending and no row are not Pro", () => {
    expect(proState(m("PAST_DUE", "2027-01-10T00:00:00Z"), NOW)).toBe("past_due");
    expect(proState(m("PENDING", null), NOW)).toBe("pending");
    expect(proState(null, NOW)).toBe("none");
    for (const s of ["past_due", "pending", "ended", "none"] as const) expect(isProState(s)).toBe(false);
    for (const s of ["active", "ending"] as const) expect(isProState(s)).toBe(true);
  });
});
