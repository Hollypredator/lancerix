import { describe, expect, it } from "vitest";

import { registerSchema, signupMetadata } from "@/lib/validations/auth";

const base = { email: "a@ornek.test", password: "12345678", fullName: "Örnek", referralSource: "" };
const meta = (role: string) => signupMetadata(registerSchema.parse({ ...base, role }));

describe("agency signup", () => {
  it("creates an agency as a freelancer account flagged as agency", () => {
    expect(meta("AGENCY")).toMatchObject({ role: "FREELANCER", is_agency: true });
  });

  it("does not flag freelancers or clients", () => {
    expect(meta("FREELANCER")).toMatchObject({ role: "FREELANCER", is_agency: false });
    expect(meta("CLIENT")).toMatchObject({ role: "CLIENT", is_agency: false });
  });

  it("still refuses a self-assigned admin role", () => {
    expect(registerSchema.safeParse({ ...base, role: "ADMIN" }).success).toBe(false);
  });
});
