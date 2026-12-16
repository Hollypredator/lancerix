import { z } from "zod";

import { parseTryToKurus } from "@/lib/escrow/money";

import { SERVICE_CATALOG } from "@/lib/validations/services";
import type { ProjectCategory } from "@/lib/validations/project-category";

/** Reference project limits: free 3, Pro 20 (enforced in Postgres). */
export const FREE_REFERENCE_LIMIT = 3;
export const PRO_REFERENCE_LIMIT = 20;

/** The service values that belong to one category: what the directory filters by. */
export function serviceValuesFor(category: ProjectCategory): string[] {
  return SERVICE_CATALOG[category].items.map((i) => i.value);
}

const optional = (max: number, message: string) =>
  z
    .string()
    .transform((v) => v.trim())
    .refine((v) => v.length <= max, message)
    .transform((v) => (v === "" ? null : v));

export const referenceSchema = z.object({
  title: z.string().trim().min(3, "Projeye bir başlık ver.").max(120, "Başlık çok uzun."),
  description: optional(800, "Açıklama çok uzun."),
  url: optional(500, "Bağlantı çok uzun.").refine(
    (v) => v === null || /^https?:\/\/\S+$/.test(v),
    "Bağlantı http:// veya https:// ile başlamalı.",
  ),
  year: z
    .string()
    .transform((v) => v.trim())
    .transform((v, ctx) => {
      if (v === "") return null;
      const n = Number(v);
      if (!Number.isInteger(n) || n < 2000 || n > 2100) {
        ctx.addIssue({ code: "custom", message: "Yılı 2024 gibi yaz." });
        return z.NEVER;
      }
      return n;
    }),
});

export type ReferenceInput = z.infer<typeof referenceSchema>;

/** A quote request aimed at one freelancer picked from the directory. */
export const profileRequestSchema = z.object({
  publicId: z.string().trim().min(4, "Freelancer bulunamadı.").max(32),
  title: z.string().trim().min(3, "Projeye kısa bir başlık ver.").max(200, "Başlık çok uzun."),
  brief: z
    .string()
    .trim()
    .min(20, "İhtiyacını en az bir iki cümleyle anlat.")
    .max(4000, "Açıklama çok uzun."),
});

/** Optional "starting from" price in TRY; empty clears it. Stored as kurus. */
export const startingPriceSchema = z
  .string()
  .transform((v) => v.trim())
  .transform((v, ctx) => {
    if (v === "") return null;
    try {
      const kurus = parseTryToKurus(v);
      if (kurus < 100) throw new Error("small");
      return kurus;
    } catch {
      ctx.addIssue({ code: "custom", message: "Fiyatı 2.500,00 gibi yaz." });
      return z.NEVER;
    }
  });

/** "Projeni anlat": the client's brief, 20 to 1000 characters. Never stored. */
export const briefSchema = z
  .string()
  .trim()
  .min(20, "Projeni en az bir iki cümleyle anlat.")
  .max(1000, "Brief çok uzun.");

const CATALOG_VALUES = new Set(
  Object.values(SERVICE_CATALOG).flatMap((group) => group.items.map((item) => item.value)),
);

/** Services chosen on the brief page: catalog values only, no duplicates, at most 3. Never throws. */
export const catalogServicesSchema = z
  .array(z.string())
  .catch([])
  .transform((values) => [...new Set(values.filter((v) => CATALOG_VALUES.has(v)))].slice(0, 3));

export const TEAM_SIZES = ["2-5", "6-15", "16-50", "50+"] as const;

/** "Profil türü" on the profile panel. A freelancer profile carries no team size. */
export const agencySettingsSchema = z
  .object({
    kind: z.enum(["freelancer", "agency"]),
    teamSize: z.union([z.literal(""), z.enum(TEAM_SIZES)]),
  })
  .transform(({ kind, teamSize }) => ({
    is_agency: kind === "agency",
    team_size: kind === "agency" && teamSize !== "" ? teamSize : null,
  }));
