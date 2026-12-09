/**
 * True when a signature on an AGREEMENT comes from a page that showed other
 * terms than the ones in the database now (an old tab, or an edit that landed
 * in between). The signer has to reload and read the current offer first.
 * Older contract types have no offer versions and are never stale here.
 */
export function isStaleOffer(
  productType: string,
  shownVersion: FormDataEntryValue | null,
  currentVersion: number,
): boolean {
  if (productType !== "AGREEMENT") return false;
  if (typeof shownVersion !== "string" || !/^\d+$/.test(shownVersion)) return true;
  return Number(shownVersion) !== currentVersion;
}

/**
 * Signatures that count for the terms in force. contract_signatures is
 * append-only, so after an AGREEMENT is re-offered its older signatures stay
 * in the table as history; they must not read as "signed" for the new terms.
 * Contracts that were never re-offered stay on version 1, so nothing changes
 * for them.
 */
export function currentSignatures<T extends { offer_version: number }>(
  signatures: readonly T[],
  offerVersion: number,
): T[] {
  return signatures.filter((s) => s.offer_version === offerVersion);
}
