import { describe, expect, it } from "vitest";

import { mapPolarSubscriptionStatus as map } from "./polar-subscription-status";

describe("mapPolarSubscriptionStatus", () => {
  it("grants ACTIVE only for a paid, active subscription", () => {
    expect(map("subscription.active", "active", false)).toBe("ACTIVE");
    expect(map("subscription.updated", "active", null)).toBe("ACTIVE");
  });

  it("never grants ACTIVE when payment is not confirmed", () => {
    for (const s of ["incomplete", "unpaid", "trialing", "incomplete_expired", undefined, "something_new"]) {
      expect(map("subscription.created", s, false)).not.toBe("ACTIVE");
      expect(map("subscription.updated", s, false)).not.toBe("ACTIVE");
    }
  });

  it("maps failed payments and cancellations", () => {
    expect(map("subscription.updated", "past_due", false)).toBe("PAST_DUE");
    expect(map("subscription.updated", "unpaid", false)).toBe("PAST_DUE");
    expect(map("subscription.updated", "active", true)).toBe("CANCELED");
    expect(map("subscription.canceled", "active", false)).toBe("CANCELED");
    expect(map("subscription.revoked", "active", false)).toBe("CANCELED");
  });
});
