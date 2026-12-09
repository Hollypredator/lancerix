import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { agreementSchema, agreementUpdateSchema, parseTryToKurus } from "@/lib/validations/agreement";

const VALID = {
  requestId: "6f1d2c3b-4a5e-4f60-8a7b-9c0d1e2f3a4b",
  title: "Kurumsal web sitesi",
  scopeOfWork: "Beş sayfalık kurumsal site, iletişim formu ve blog dahil.",
  projectCategory: "SOFTWARE",
  amount: "15.000",
  dueDate: "2027-01-15",
  revisionsIncluded: "2",
  paymentNote: "%50 başta, %50 teslimde",
};

describe("parseTryToKurus", () => {
  it("reads Turkish thousands and decimal separators", () => {
    expect(parseTryToKurus("12.500,50")).toBe(1250050);
  });

  it("reads a dot as the decimal separator when it is not a thousands group", () => {
    expect(parseTryToKurus("12500.5")).toBe(1250050);
  });

  it("reads a whole number", () => {
    expect(parseTryToKurus("12500")).toBe(1250000);
  });

  it("rejects zero, negatives and text", () => {
    expect(parseTryToKurus("0")).toBeNull();
    expect(parseTryToKurus("-5")).toBeNull();
    expect(parseTryToKurus("abc")).toBeNull();
    expect(parseTryToKurus("")).toBeNull();
  });

  it("rejects more than two decimal digits", () => {
    expect(parseTryToKurus("10,555")).toBeNull();
  });
});

describe("agreementSchema", () => {
  it("turns the amount into kurus", () => {
    const parsed = agreementSchema.safeParse(VALID);
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.amount).toBe(1500000);
  });

  it("caps included revisions at 10 and allows 0", () => {
    expect(agreementSchema.safeParse({ ...VALID, revisionsIncluded: "11" }).success).toBe(false);
    const zero = agreementSchema.safeParse({ ...VALID, revisionsIncluded: "0" });
    expect(zero.success && zero.data.revisionsIncluded).toBe(0);
  });

  it("stores a blank payment note as null and refuses one over 1000 characters", () => {
    const blank = agreementSchema.safeParse({ ...VALID, paymentNote: "   " });
    expect(blank.success && blank.data.paymentNote).toBeNull();
    expect(agreementSchema.safeParse({ ...VALID, paymentNote: "a".repeat(1001) }).success).toBe(false);
  });

  it("requires a scope of at least 20 characters", () => {
    expect(agreementSchema.safeParse({ ...VALID, scopeOfWork: "a".repeat(19) }).success).toBe(false);
  });

  it("allows an empty due date", () => {
    const parsed = agreementSchema.safeParse({ ...VALID, dueDate: "" });
    expect(parsed.success && parsed.data.dueDate).toBeNull();
  });

  it("refuses an unreadable amount with a Turkish message", () => {
    const parsed = agreementSchema.safeParse({ ...VALID, amount: "abc" });
    expect(parsed.success).toBe(false);
    if (!parsed.success) expect(parsed.error.issues[0]?.message).toBe("Geçerli bir tutar yaz.");
  });
});

describe("agreementUpdateSchema", () => {
  it("takes a contract id instead of a request id", () => {
    const { requestId: _omit, ...rest } = VALID;
    void _omit;
    const parsed = agreementUpdateSchema.safeParse({
      ...rest,
      contractId: "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d",
    });
    expect(parsed.success).toBe(true);
  });
});

describe("agreement due date", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // 2026-12-09 23:30 in Istanbul (UTC+3), still the 9th there.
    vi.setSystemTime(new Date("2026-12-09T20:30:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  const dueError = (dueDate: string) => {
    const parsed = agreementSchema.safeParse({ ...VALID, dueDate });
    return parsed.success ? null : parsed.error.issues[0]?.message;
  };

  it("accepts today and later dates", () => {
    expect(dueError("2026-12-09")).toBeNull();
    expect(dueError("2027-01-15")).toBeNull();
  });

  it("refuses a date in the past", () => {
    expect(dueError("2026-12-08")).toBe("Teslim tarihi geçmiş bir gün olamaz.");
  });

  it("refuses a day that does not exist", () => {
    expect(dueError("2027-02-31")).toBe("Geçerli bir tarih seç.");
  });
});
