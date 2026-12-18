import { beforeEach, describe, expect, it, vi } from "vitest";

const { track, cookieValue } = vi.hoisted(() => ({
  track: vi.fn(),
  cookieValue: { current: undefined as string | undefined },
}));
vi.mock("server-only", () => ({}));
vi.mock("@vercel/analytics/server", () => ({ track }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () =>
      cookieValue.current ? { value: cookieValue.current } : undefined,
  }),
}));

import {
  allowsOptional,
  consentCookie,
  parseConsent,
  readConsentCookie,
} from "./consent";
import { trackIfAllowed } from "./track";

describe("consent cookie", () => {
  it("reads back what was written", () => {
    const written = consentCookie("necessary", true).split(";")[0]!;
    expect(readConsentCookie(`a=1; ${written}; b=2`)).toBe("necessary");
  });

  it("treats a missing or unknown value as no choice", () => {
    expect(readConsentCookie("a=1")).toBeNull();
    expect(parseConsent("yes")).toBeNull();
    expect(allowsOptional(null)).toBe(false);
  });

  it("allows optional things only after accepting all", () => {
    expect(allowsOptional("all")).toBe(true);
    expect(allowsOptional("necessary")).toBe(false);
    expect(allowsOptional("rejected")).toBe(false);
  });
});

describe("trackIfAllowed", () => {
  beforeEach(() => track.mockClear());

  it.each([undefined, "necessary", "rejected"])(
    "sends nothing for %s",
    async (choice) => {
      cookieValue.current = choice;
      await trackIfAllowed("e");
      expect(track).not.toHaveBeenCalled();
    },
  );

  it("sends the event after accepting all", async () => {
    cookieValue.current = "all";
    await trackIfAllowed("e", { n: 1 });
    expect(track).toHaveBeenCalledWith("e", { n: 1 });
  });
});
