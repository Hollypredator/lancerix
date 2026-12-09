import { describe, expect, it } from "vitest";

import { contractActionState, type Contract } from "@/lib/data/contracts";

function contract(overrides: Partial<Contract>): Contract {
  const base: Partial<Contract> = {
    id: "c0000000-0000-4000-8000-000000000001",
    product_type: "AGREEMENT",
    status: "ACTIVE",
    created_at: new Date().toISOString(),
    planned_start_date: null,
    work_started_at: null,
    freelancer_start_confirmed: false,
    client_start_confirmed: false,
    revisions_included: 2,
    revisions_used: 0,
  };
  return { ...base, ...overrides } as Contract;
}

describe("contractActionState for AGREEMENT", () => {
  it("asks nothing of either side once the agreement is signed", () => {
    expect(contractActionState(contract({}), "freelancer", true, null, [])).toBeNull();
    expect(contractActionState(contract({}), "client", true, null, [])).toBeNull();
  });

  it("asks the client to sign an offer under review", () => {
    const state = contractActionState(contract({ status: "PENDING_REVIEW" }), "client", false, null, []);
    expect(state?.label).toBe("İmzanı bekliyor");
  });

  it("tells the freelancer a revision was requested", () => {
    const state = contractActionState(contract({ status: "REVISION_REQUESTED" }), "freelancer", false, null, []);
    expect(state?.label).toBe("Değişiklik istendi");
  });

  it("tells the freelancer the offer was rejected", () => {
    const state = contractActionState(contract({ status: "REJECTED" }), "freelancer", false, null, []);
    expect(state?.label).toBe("Teklif reddedildi");
  });
});

describe("contractActionState for older contracts", () => {
  it("still asks a QA_ONLY contract for a start date", () => {
    const state = contractActionState(contract({ product_type: "QA_ONLY" }), "freelancer", true, null, []);
    expect(state?.label).toBe("Başlangıç tarihi belirle");
  });
});
