import { describe, expect, it } from "vitest";

import { agencySettingsSchema } from "@/lib/validations/directory";

describe("agencySettingsSchema", () => {
  it("reads an agency with a team size", () => {
    expect(agencySettingsSchema.parse({ kind: "agency", teamSize: "6-15" })).toEqual({
      is_agency: true,
      team_size: "6-15",
    });
  });

  it("allows an agency that does not state its size", () => {
    expect(agencySettingsSchema.parse({ kind: "agency", teamSize: "" })).toEqual({
      is_agency: true,
      team_size: null,
    });
  });

  it("clears the team size when the profile is a freelancer", () => {
    expect(agencySettingsSchema.parse({ kind: "freelancer", teamSize: "50+" })).toEqual({
      is_agency: false,
      team_size: null,
    });
  });

  it("rejects a size outside the list and an unknown kind", () => {
    expect(agencySettingsSchema.safeParse({ kind: "agency", teamSize: "çok" }).success).toBe(false);
    expect(agencySettingsSchema.safeParse({ kind: "admin", teamSize: "" }).success).toBe(false);
  });
});
