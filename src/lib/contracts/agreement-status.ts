const AWAITING_ANSWER = new Set(["DRAFT", "PENDING_SIGNATURES", "PENDING_REVIEW", "REVISION_REQUESTED"]);

/**
 * An AGREEMENT offer that still needs someone's answer: a signature, or the
 * freelancer's edit after a change request. A rejected offer is closed; it
 * stays in the contracts list (and can be re-offered from there) but no
 * longer sits in "waiting for an answer".
 */
export function isOfferAwaitingAnswer(status: string): boolean {
  return AWAITING_ANSWER.has(status);
}

export type AgreementSide = "freelancer" | "client" | "observer";

/**
 * Who is looking at an AGREEMENT. Only the two parties act on it; anyone else
 * RLS lets read it (an admin) sees it read-only, never with the client's
 * buttons.
 */
export function agreementSide(
  contract: { freelancer_id: string; client_id: string | null },
  userId: string,
): AgreementSide {
  if (contract.freelancer_id === userId) return "freelancer";
  if (contract.client_id === userId) return "client";
  return "observer";
}

/**
 * What the contract PDF may carry. An AGREEMENT is a plain signed contract:
 * it never comes as the expert/arbitration report and never carries the
 * legal-sounding verification stamp of the older delivery-seal product.
 */
export function contractPdfMode(
  productType: string,
  requestedType: string | null,
): { dossier: boolean; verifyStamp: boolean } {
  if (productType === "AGREEMENT") return { dossier: false, verifyStamp: false };
  return { dossier: requestedType === "dossier", verifyStamp: true };
}
