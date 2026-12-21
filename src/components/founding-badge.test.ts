import { describe, expect, it } from "vitest";

import { foundingText } from "@/components/founding-badge";

describe("founding badge text", () => {
  it("says Founding Freelancer by default", () => {
    expect(foundingText(false).label).toBe("Founding Freelancer");
    expect(foundingText(false).hint).toContain("freelancer");
  });

  it("says Founding Agency on agency profiles, never Freelancer", () => {
    const t = foundingText(true);
    expect(t.label).toBe("Founding Agency");
    expect(`${t.label} ${t.hint}`).not.toMatch(/freelancer/i);
  });
});
