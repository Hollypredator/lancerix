import { z } from "zod";

import { projectCategorySchema } from "@/lib/validations/project-category";

export const DEFAULT_REVISIONS = 2;
export const MAX_REVISIONS = 10;

/** 100 million lira, in kurus: a sanity ceiling, not a business rule. */
const MAX_AMOUNT_KURUS = 100_000_000_00;

/**
 * Reads a lira amount typed the Turkish way ("12.500,50") or the plain way
 * ("12500.5") into integer kurus, without ever going through a float.
 *
 * A dot is a thousands separator when the text has a comma, or when the dots
 * form proper 3-digit groups ("15.000"); otherwise it is the decimal point.
 * Zero, negatives, text and more than two decimal digits return null.
 */
export function parseTryToKurus(input: string): number | null {
  const text = input.replace(/\s/g, "");
  if (!text) return null;

  let whole: string;
  let fraction = "";

  if (text.includes(",")) {
    const [w, f, ...rest] = text.split(",");
    if (rest.length > 0 || w === undefined) return null;
    if (!/^\d{1,3}(\.\d{3})*$|^\d+$/.test(w)) return null;
    whole = w.replace(/\./g, "");
    fraction = f ?? "";
  } else if (/^\d{1,3}(\.\d{3})+$/.test(text)) {
    whole = text.replace(/\./g, "");
  } else {
    const [w, f, ...rest] = text.split(".");
    if (rest.length > 0 || w === undefined) return null;
    whole = w;
    fraction = f ?? "";
  }

  if (!/^\d+$/.test(whole) || !/^\d{0,2}$/.test(fraction)) return null;

  const kurus = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(kurus) || kurus <= 0) return null;
  return kurus;
}

const amountSchema = z.string().transform((value, ctx) => {
  const kurus = parseTryToKurus(value);
  if (kurus === null || kurus > MAX_AMOUNT_KURUS) {
    ctx.addIssue({ code: "custom", message: "Geçerli bir tutar yaz." });
    return z.NEVER;
  }
  return kurus;
});

/** A YYYY-MM-DD string that names a real calendar day (2027-02-31 does not). */
function isCalendarDay(v: string): boolean {
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

/** Today in Istanbul as YYYY-MM-DD; both parties are in Turkey. */
function todayInIstanbul(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
}

const optionalDate = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Tarihi YYYY-AA-GG biçiminde seç.")
  .refine((v) => v === "" || !/^\d{4}-\d{2}-\d{2}$/.test(v) || isCalendarDay(v), "Geçerli bir tarih seç.")
  .refine(
    (v) => v === "" || !isCalendarDay(v) || v >= todayInIstanbul(),
    "Teslim tarihi geçmiş bir gün olamaz.",
  )
  .transform((v) => (v === "" ? null : v));

const paymentNote = z
  .string()
  .trim()
  .max(1000, "Ödeme notu en fazla 1000 karakter olabilir.")
  .transform((v) => (v === "" ? null : v));

const terms = {
  title: z.string().trim().min(3, "Başlık en az 3 karakter olmalı.").max(200, "Başlık en fazla 200 karakter olabilir."),
  scopeOfWork: z
    .string()
    .trim()
    .min(20, "Kapsamı en az 20 karakterle anlat.")
    .max(8000, "Kapsam en fazla 8000 karakter olabilir."),
  projectCategory: projectCategorySchema,
  amount: amountSchema,
  dueDate: optionalDate,
  revisionsIncluded: z.coerce
    .number()
    .int("Revizyon sayısı tam sayı olmalı.")
    .min(0, "Revizyon sayısı 0 ile 10 arasında olmalı.")
    .max(MAX_REVISIONS, "Revizyon sayısı 0 ile 10 arasında olmalı."),
  paymentNote,
};

/** A freelancer's first offer on a quote request. */
export const agreementSchema = z.object({
  requestId: z.string().uuid("Talep bulunamadı."),
  ...terms,
});

/** The same terms, edited after a revision request or a rejection. */
export const agreementUpdateSchema = z.object({
  contractId: z.string().uuid("Sözleşme bulunamadı."),
  ...terms,
});

export type AgreementInput = z.infer<typeof agreementSchema>;
export type AgreementUpdateInput = z.infer<typeof agreementUpdateSchema>;
