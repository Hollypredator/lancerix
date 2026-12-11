/**
 * Maps a Polar subscription webhook to the status we store on
 * freelancer_memberships / monitoring_subscriptions.
 *
 * Only Polar's "active" grants access. Every other status (unpaid,
 * incomplete, incomplete_expired, trialing, unknown future values) must NOT
 * become ACTIVE: the old mapping treated anything that was not past_due as
 * ACTIVE, so a subscription whose payment never went through still unlocked
 * Pro. Fail closed.
 */
export type StoredSubscriptionStatus = "PENDING" | "ACTIVE" | "PAST_DUE" | "CANCELED";

export function mapPolarSubscriptionStatus(
  eventType: string,
  polarStatus: string | undefined,
  cancelAtPeriodEnd: boolean | null | undefined,
): StoredSubscriptionStatus {
  if (eventType === "subscription.revoked" || eventType === "subscription.canceled") return "CANCELED";
  switch (polarStatus) {
    case "active":
      return cancelAtPeriodEnd === true ? "CANCELED" : "ACTIVE";
    case "canceled":
    case "incomplete_expired":
      return "CANCELED";
    case "past_due":
    case "unpaid":
      return "PAST_DUE";
    default:
      // incomplete, trialing, missing or unknown: payment not confirmed.
      return "PENDING";
  }
}
