"use server";

import type { Route } from "next";
import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth/session";
import { createFreelancerProCheckout } from "@/lib/polar";
import { createClient } from "@/lib/supabase/server";

/**
 * Reserve the membership row (the RPC refuses a freelancer who is already Pro),
 * then send them to Polar. Status only ever becomes ACTIVE through the webhook.
 */
export async function startPro(): Promise<void> {
  await requireRole("FREELANCER");
  const supabase = await createClient();
  const { data: membershipId, error } = await supabase.rpc("start_freelancer_membership");
  if (error || !membershipId) {
    redirect(`/freelancer/pro?pro=${error?.message.includes("already Pro") ? "already" : "error"}`);
  }

  let url: string;
  try {
    url = await createFreelancerProCheckout(membershipId);
  } catch (e) {
    console.error("[FAIL] startPro checkout", e);
    redirect("/freelancer/pro?pro=error");
  }
  // External Polar URL (or the local mock path): not a typed app route.
  redirect(url as Route);
}
