import { describe, expect, it } from "vitest";

import { renderContractDocument } from "@/lib/contracts/document";
import type { Contract } from "@/lib/data/contracts";
import { formatKurus } from "@/lib/escrow/money";

const PAYMENT_CLAUSE =
  "Ödeme taraflar arasında platform dışında yapılır; Lancerix ödemeye taraf değildir, para tutmaz ve işlemden ücret almaz.";

function agreement(overrides: Partial<Contract> = {}): Contract {
  const base: Partial<Contract> = {
    id: "c0000000-0000-4000-8000-000000000001",
    reference: "LX-TEST1",
    title: "Kurumsal web sitesi",
    scope_of_work: "Beş sayfalık kurumsal site, iletişim formu ve blog.",
    product_type: "AGREEMENT",
    project_category: "SOFTWARE",
    project_amount_kurus: 1500000,
    due_date: "2027-01-15",
    revisions_included: 2,
    revisions_used: 0,
    payment_note: "%50 başta",
    platform_fee_bps: 0,
    stopaj_bps: 0,
    objection_window_days: 5,
  };
  return { ...base, ...overrides } as Contract;
}

const PARTIES = { freelancerName: "Ayşe Yılmaz", clientName: "Mehmet Kaya", company: null };

/** The body is wrapped to a fixed width; compare sentences with whitespace folded. */
const flat = (text: string) => text.replace(/\s+/g, " ");

describe("renderContractDocument for AGREEMENT", () => {
  it("makes no legal-signature or arbitration claim", () => {
    const doc = flat(renderContractDocument(agreement(), [], PARTIES, []));
    expect(doc).toContain("kabul ettiklerini Lancerix üzerinden verdikleri onayla beyan ederler.");
    expect(doc).not.toMatch(/elektronik imza|hakem|bilirkişi|delil|TBK|HMK/i);
  });

  it("names the category and both parties' Lancerix ids", () => {
    const doc = renderContractDocument(
      agreement(),
      [],
      { ...PARTIES, freelancerPublicId: "LX-F1", clientPublicId: "LX-C1" },
      [],
    );
    expect(doc).toContain("Hizmeti veren : Ayşe Yılmaz (Lancerix ID: LX-F1)");
    expect(doc).toContain("Hizmeti alan  : Mehmet Kaya (Lancerix ID: LX-C1)");
    expect(doc).toContain("Kategori      : Yazılım & Web");
  });

  it("states the price, due date, revisions and payment note", () => {
    const doc = renderContractDocument(agreement(), [], PARTIES, []);
    expect(doc).toContain(`Toplam bedel  : ${formatKurus(1500000)}`);
    expect(doc).toContain("Teslim tarihi : 2027-01-15");
    expect(doc).toContain("Dahil revizyon: 2");
    expect(doc).toContain("%50 başta");
  });

  it("says payment happens outside the platform", () => {
    const doc = renderContractDocument(agreement(), [], PARTIES, []);
    expect(flat(doc)).toContain(PAYMENT_CLAUSE);
  });

  it("carries no fee, withholding, objection or milestone terms", () => {
    const doc = renderContractDocument(agreement(), [], PARTIES, []);
    expect(doc).not.toContain("Stopaj");
    expect(doc).not.toContain("Hizmet bedeli");
    expect(doc).not.toContain("İtiraz");
    expect(doc).not.toContain("AŞAMA");
    expect(doc).not.toContain("Fatura edilen");
  });

  it("renders the same bytes every time", () => {
    const a = renderContractDocument(agreement(), [], PARTIES, []);
    const b = renderContractDocument(agreement(), [], PARTIES, []);
    expect(a).toBe(b);
  });

  it("says when no due date was set", () => {
    const doc = renderContractDocument(agreement({ due_date: null }), [], PARTIES, []);
    expect(doc).toContain("Teslim tarihi : Belirtilmedi");
  });
});
