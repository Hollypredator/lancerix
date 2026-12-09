import { describe, expect, it } from "vitest";

import { agreementSide, isOfferAwaitingAnswer } from "@/lib/contracts/agreement-status";

describe("isOfferAwaitingAnswer", () => {
  it("counts offers still waiting on a signature or the freelancer's edit", () => {
    for (const status of ["DRAFT", "PENDING_SIGNATURES", "PENDING_REVIEW", "REVISION_REQUESTED"]) {
      expect(isOfferAwaitingAnswer(status)).toBe(true);
    }
  });

  it("leaves rejected and signed offers out", () => {
    expect(isOfferAwaitingAnswer("REJECTED")).toBe(false);
    expect(isOfferAwaitingAnswer("ACTIVE")).toBe(false);
  });
});

describe("agreementSide", () => {
  const contract = { freelancer_id: "f", client_id: "c" };

  it("knows the two parties", () => {
    expect(agreementSide(contract, "f")).toBe("freelancer");
    expect(agreementSide(contract, "c")).toBe("client");
  });

  it("treats anyone else who can open it (an admin) as a read-only observer", () => {
    expect(agreementSide(contract, "admin")).toBe("observer");
  });
});
