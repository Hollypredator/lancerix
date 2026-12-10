import { after } from "next/server";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { validateEvent, WebhookVerificationError } from "@polar-sh/sdk/webhooks";

import type { Database } from "@/lib/supabase/database.types";
import { notifyStandaloneCheckPaid } from "@/lib/notify/email";
import { mapPolarSubscriptionStatus } from "@/lib/polar-subscription-status";
import { runScanForPaidOrder } from "@/lib/qa/standalone-order";

/**
 * Marks a QA tier order (or a standalone_qa_orders row) paid once Polar
 * confirms the order.
 *
 * Signature verification runs unconditionally, same reasoning as the
 * LemonSqueezy route this replaces: an env-gated check that only applies "in
 * production" does not apply on every preview deploy and every local run,
 * exactly where an attacker would rather send a forged order.paid.
 * POLAR_WEBHOOK_SECRET is required, not defaulted, so a missing secret fails
 * closed instead of silently verifying against a guessable placeholder.
 * validateEvent() (from @polar-sh/sdk/webhooks) does the actual Standard
 * Webhooks signature check -- not hand-rolled HMAC here, unlike the
 * LemonSqueezy route, because Polar's own SDK already ships a verifier.
 *
 * For a standalone order this is also what starts the scan: since the
 * pay-first switch (2026-09-08) nothing is scanned until payment is
 * confirmed, and a verified order.paid is the only trustworthy confirmation
 * we get. The scan itself goes through after() rather than being awaited --
 * a full package takes minutes, and Polar treats a slow endpoint as failed
 * and redelivers, which would queue a second scan behind the first. The
 * PENDING -> PAID guard on the update below is what makes that redelivery
 * harmless: only the first one matches, so only the first one scans
 * (runScanForPaidOrder re-checks for existing rows anyway).
 *
 * This never touches contracts.status. A QA tier order's payment has no
 * bearing on contract state -- that state machine is owned by
 * transition_delivery()/transition_milestone(), not by a webhook.
 *
 * Dispatches on which metadata key is present rather than trying both
 * tables blindly: qa_tier_order_id and standalone_order_id are two disjoint
 * UUID spaces (different tables), so only one lookup should ever run per
 * event -- matching by ID against the wrong table would just find nothing,
 * but there's no reason to pay for the extra round trip on every event.
 */
// after() work still runs inside this function's lifetime on Vercel, and the
// scan it schedules is a real headless-Chromium package run -- minutes, not
// milliseconds. Without this the platform default (10s on Hobby) kills the
// scan after the webhook has already answered 200, leaving a paid order with
// no report and no error anywhere. Same value site-kontrol/page.tsx uses for
// the re-scan action.
export const maxDuration = 300;

export async function POST(req: Request) {
  const secret = process.env.POLAR_WEBHOOK_SECRET;
  if (!secret) {
    console.error("POLAR_WEBHOOK_SECRET is not configured.");
    return new NextResponse("Webhook not configured", { status: 500 });
  }

  const text = await req.text();
  const headers = Object.fromEntries(req.headers);

  let event: Awaited<ReturnType<typeof validateEvent>>;
  try {
    event = validateEvent(text, headers, secret);
  } catch (err) {
    if (err instanceof WebhookVerificationError) {
      return new NextResponse("Invalid signature", { status: 401 });
    }
    console.error("Polar webhook payload could not be parsed:", err);
    return new NextResponse("Invalid payload", { status: 400 });
  }

  const supabaseFor = () =>
    createClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    );

  // Monitoring subscriptions: Polar owns the lifecycle, this mirrors it. The
  // status column is the scanner's authorization -- runMonitoringScan and
  // dueSiteIds both refuse anything that is not ACTIVE -- so a cancellation
  // landing here is what actually stops us scanning someone's site.
  if (event.type.startsWith("subscription.")) {
    const sub = event.data as unknown as {
      id?: string;
      status?: string;
      currentPeriodEnd?: string | Date | null;
      cancelAtPeriodEnd?: boolean | null;
      metadata?: Record<string, unknown> | null;
    };

    // Freelancer Pro. is_pro() reads this row live: ACTIVE, or CANCELED while
    // the paid period has not ended. A cancel-at-period-end keeps Pro until
    // then; a revoke ends it immediately.
    const status = mapPolarSubscriptionStatus(event.type, sub.status, sub.cancelAtPeriodEnd);
    const membershipId = sub.metadata?.freelancer_membership_id;
    if (typeof membershipId === "string") {
      const revoked = event.type === "subscription.revoked";
      const canceled = status === "CANCELED";
      const now = new Date().toISOString();
      const { error: memberError } = await supabaseFor()
        .from("freelancer_memberships")
        .update({
          status,
          provider_reference: sub.id ?? null,
          current_period_end: revoked
            ? now
            : sub.currentPeriodEnd
              ? new Date(sub.currentPeriodEnd).toISOString()
              : null,
          canceled_at: canceled ? now : null,
        })
        .eq("id", membershipId);
      if (memberError) {
        console.error("Failed to sync freelancer membership:", memberError);
        return new NextResponse("Database error", { status: 500 });
      }
      return new NextResponse("Success", { status: 200 });
    }

    const subscriptionId = sub.metadata?.monitoring_subscription_id;
    if (typeof subscriptionId !== "string") {
      return new NextResponse("Event ignored", { status: 200 });
    }

    // Monitoring keeps scanning until the period ends on a cancel-at-period-end
    // (the scanner only honours ACTIVE), so the flag is not passed here.
    const monitoringStatus = mapPolarSubscriptionStatus(event.type, sub.status, false);
    const canceled = monitoringStatus === "CANCELED";
    const periodEnd = sub.currentPeriodEnd ? new Date(sub.currentPeriodEnd).toISOString() : null;

    const { error: subError } = await supabaseFor()
      .from("monitoring_subscriptions")
      .update({
        // Polar's own status strings are lowercase and richer than ours; map
        // rather than store, so the scanner keeps checking one known value.
        // Only Polar "active" becomes ACTIVE (fail closed).
        status: monitoringStatus,
        provider_reference: sub.id ?? null,
        current_period_end: periodEnd,
        canceled_at: canceled ? new Date().toISOString() : null,
      })
      .eq("id", subscriptionId);

    if (subError) {
      console.error("Failed to sync monitoring subscription:", subError);
      return new NextResponse("Database error", { status: 500 });
    }

    return new NextResponse("Success", { status: 200 });
  }

  if (event.type !== "order.paid") {
    return new NextResponse("Event ignored", { status: 200 });
  }

  const qaOrderId = event.data.metadata?.qa_tier_order_id;
  const standaloneOrderId = event.data.metadata?.standalone_order_id;
  const monitoringSubscriptionId = event.data.metadata?.monitoring_subscription_id;
  const listingBoostId = event.data.metadata?.listing_boost_id;
  const profileBoostId = event.data.metadata?.profile_boost_id;
  const orderId = event.data.id;

  // Listing boost: a one-time order. apply_listing_boost flips PENDING -> PAID
  // once and extends featured_until, so a redelivered webhook is harmless
  // (returns false, nothing extended). service_role only.
  if (typeof listingBoostId === "string") {
    const { error: boostError } = await supabaseFor().rpc("apply_listing_boost", {
      p_boost_id: listingBoostId,
      p_provider_reference: orderId,
    });
    if (boostError) {
      console.error("Failed to apply listing boost:", boostError);
      return new NextResponse("Database error", { status: 500 });
    }
    return new NextResponse("Success", { status: 200 });
  }

  // Profile boost: same one-time rules as the listing boost above, applied to
  // the freelancer profile (apply_profile_boost, service_role only).
  if (typeof profileBoostId === "string") {
    const { error: profileBoostError } = await supabaseFor().rpc("apply_profile_boost", {
      p_boost_id: profileBoostId,
      p_provider_reference: orderId,
    });
    if (profileBoostError) {
      console.error("Failed to apply profile boost:", profileBoostError);
      return new NextResponse("Database error", { status: 500 });
    }
    return new NextResponse("Success", { status: 200 });
  }

  // Freelancer Pro renewal (order.paid carries the subscription metadata).
  const freelancerMembershipId = event.data.metadata?.freelancer_membership_id;
  if (typeof freelancerMembershipId === "string") {
    const { error: renewError } = await supabaseFor()
      .from("freelancer_memberships")
      .update({ status: "ACTIVE", canceled_at: null })
      .eq("id", freelancerMembershipId);
    if (renewError) {
      console.error("Failed to mark freelancer membership renewed:", renewError);
      return new NextResponse("Database error", { status: 500 });
    }
    return new NextResponse("Success", { status: 200 });
  }

  // A subscription renewal arrives as order.paid carrying the subscription's
  // metadata. It buys another period, not another scan: the scheduler decides
  // when to scan, so all this does is extend the period the scanner honours.
  if (typeof monitoringSubscriptionId === "string") {
    const { error: renewError } = await supabaseFor()
      .from("monitoring_subscriptions")
      .update({ status: "ACTIVE", canceled_at: null })
      .eq("id", monitoringSubscriptionId);
    if (renewError) {
      console.error("Failed to mark monitoring subscription renewed:", renewError);
      return new NextResponse("Database error", { status: 500 });
    }
    return new NextResponse("Success", { status: 200 });
  }

  if (typeof qaOrderId !== "string" && typeof standaloneOrderId !== "string") {
    return new NextResponse("Missing qa_tier_order_id/standalone_order_id in metadata", {
      status: 400,
    });
  }

  const supabase = supabaseFor();

  const table = typeof qaOrderId === "string" ? "qa_tier_orders" : "standalone_qa_orders";
  const targetId = typeof qaOrderId === "string" ? qaOrderId : (standaloneOrderId as string);

  const { data: updatedData, error } = await supabase
    .from(table)
    .update({
      payment_status: "PAID",
      provider_reference: orderId,
      paid_at: new Date().toISOString(),
    })
    .eq("id", targetId)
    .eq("payment_status", "PENDING")
    .select()
    .single();

  if (error) {
    console.error(`Failed to mark ${table} row paid:`, error);
    return new NextResponse("Database error", { status: 500 });
  }

  if (table === "standalone_qa_orders" && updatedData) {
    const standaloneRow = updatedData as {
      id: string;
      requested_by_user_id: string;
      target_url: string;
      package_id?: string | null;
      check_type?: string | null;
    };
    const pkgLabel = standaloneRow.package_id ?? standaloneRow.check_type ?? "Tekil QA Tarama";

    after(async () => {
      const scan = await runScanForPaidOrder(standaloneRow.id);
      if (!scan.ok) {
        // Paid but unscannable is the one failure the customer must never
        // discover on their own -- runScanForPaidOrder writes ERROR rows for
        // the modules themselves, so this only fires when the write failed too.
        console.error(`[FAIL] paid standalone order ${standaloneRow.id} produced no report: ${scan.error}`);
      }
    });

    try {
      await notifyStandaloneCheckPaid({
        toUserId: standaloneRow.requested_by_user_id,
        orderId: standaloneRow.id,
        targetUrl: standaloneRow.target_url,
        packageName: pkgLabel,
      });
    } catch (e) {
      console.error("Failed to send standalone payment confirmation email:", e);
    }
  }

  return new NextResponse("Success", { status: 200 });
}
