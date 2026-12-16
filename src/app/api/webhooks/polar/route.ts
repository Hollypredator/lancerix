import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { validateEvent, WebhookVerificationError } from "@polar-sh/sdk/webhooks";

import type { Database } from "@/lib/supabase/database.types";

/**
 * Polar webhook: Freelancer Pro subscription state and "Öne çıkar" boost
 * payments. The signature check runs unconditionally and a missing
 * POLAR_WEBHOOK_SECRET fails closed. Events for anything else are
 * acknowledged and ignored.
 */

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
    const membershipId = sub.metadata?.freelancer_membership_id;
    if (typeof membershipId === "string") {
      const revoked = event.type === "subscription.revoked";
      const canceled = revoked || event.type === "subscription.canceled" || sub.cancelAtPeriodEnd === true;
      const now = new Date().toISOString();
      const { error: memberError } = await supabaseFor()
        .from("freelancer_memberships")
        .update({
          status: canceled ? "CANCELED" : sub.status === "past_due" ? "PAST_DUE" : "ACTIVE",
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

    return new NextResponse("Event ignored", { status: 200 });
  }

  if (event.type !== "order.paid") {
    return new NextResponse("Event ignored", { status: 200 });
  }

  const profileBoostId = event.data.metadata?.profile_boost_id;
  const orderId = event.data.id;

  // Profile boost: a one-time order. apply_profile_boost flips PENDING -> PAID
  // once, so a redelivered webhook extends nothing. service_role only.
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

  return new NextResponse("Event ignored", { status: 200 });
}
