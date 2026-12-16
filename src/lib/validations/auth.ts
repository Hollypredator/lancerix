import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Geçerli bir e-posta adresi gir."),
  password: z.string().min(8, "Parola en az 8 karakter olmalı."),
});

/**
 * Mirrors the CHECK constraint on profiles.referral_source
 * (20260907000000_signup_referral_source.sql) -- change one, change both.
 */
export const REFERRAL_SOURCES = [
  "GOOGLE",
  "SOCIAL_MEDIA",
  "FRIEND_REFERRAL",
  "ADVERTISEMENT",
  "OTHER",
] as const;
export type ReferralSource = (typeof REFERRAL_SOURCES)[number];

export const registerSchema = loginSchema.extend({
  fullName: z.string().min(2, "Ad soyadını yaz."),
  // AGENCY is a signup choice, not a database role: see signupMetadata().
  role: z.enum(["FREELANCER", "AGENCY", "CLIENT"]),
  // Optional: the empty "prefer not to say" option in the form submits "",
  // which is normalized to null rather than rejected.
  referralSource: z
    .string()
    .optional()
    .transform((v) => (v ? v : null))
    .nullable()
    .refine(
      (v) => v === null || (REFERRAL_SOURCES as readonly string[]).includes(v),
      "Geçerli bir seçenek seç.",
    ),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

/** The metadata handle_new_user() seeds the profile row from. */
export function signupMetadata(input: RegisterInput) {
  return {
    full_name: input.fullName,
    role: input.role === "CLIENT" ? "CLIENT" : "FREELANCER",
    is_agency: input.role === "AGENCY",
    referral_source: input.referralSource,
  };
}
