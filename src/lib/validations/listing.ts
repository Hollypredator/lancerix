import { z } from "zod";

import { parseTryToKurus } from "@/lib/escrow/money";
import { PROJECT_CATEGORIES } from "@/lib/validations/project-category";

/** One bullet per line, blanks dropped, capped like the DB check (20). */
const lines = z
  .string()
  .default("")
  .transform((v) =>
    v
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean),
  )
  .refine((v) => v.length <= 20, "En fazla 20 madde yaz.")
  .refine((v) => v.every((l) => l.length <= 200), "Her madde en fazla 200 karakter olabilir.");

const price = z
  .string()
  .trim()
  .transform((value, ctx) => {
    try {
      const kurus = parseTryToKurus(value);
      if (kurus <= 0) throw new Error("zero");
      return kurus;
    } catch {
      ctx.addIssue({ code: "custom", message: "Fiyatı 2.500,00 gibi yaz." });
      return z.NEVER;
    }
  });

export const listingSchema = z.object({
  title: z.string().trim().min(3, "İlana bir başlık ver.").max(120, "Başlık çok uzun."),
  category: z.enum(PROJECT_CATEGORIES, { message: "Bir kategori seç." }),
  description: z
    .string()
    .trim()
    .min(20, "Hizmeti en az bir cümleyle anlat.")
    .max(4000, "Açıklama çok uzun."),
  price,
  deliveryDays: z.coerce
    .number({ message: "Teslim süresini gün olarak yaz." })
    .int("Teslim süresi tam gün olmalı.")
    .min(1, "En az 1 gün.")
    .max(180, "En fazla 180 gün."),
  revisions: z.coerce.number().int().min(0).max(20).default(1),
  includes: lines,
  excludes: lines,
  publish: z
    .string()
    .optional()
    .transform((v) => v === "on" || v === "true"),
});

export type ListingInput = z.infer<typeof listingSchema>;

/** A request raised from a listing: only the brief is the client's to write. */
export const listingRequestSchema = z.object({
  listingId: z.string().uuid("İlan bulunamadı."),
  brief: z
    .string()
    .trim()
    .min(20, "Ne istediğini en az bir cümleyle anlat.")
    .max(4000, "Açıklama çok uzun."),
});
