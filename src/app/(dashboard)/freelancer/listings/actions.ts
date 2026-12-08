"use server";

import { revalidatePath } from "next/cache";
import type { Route } from "next";
import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth/session";
import { FAIL, firstIssue, OK, toUserMessage, type FormState } from "@/lib/forms";
import { createListingBoostCheckout } from "@/lib/polar";
import { createClient } from "@/lib/supabase/server";
import { listingSchema } from "@/lib/validations/listing";

function refresh(id?: string) {
  revalidatePath("/freelancer/listings");
  revalidatePath("/ilanlar");
  if (id) revalidatePath(`/ilanlar/${id}`);
}

/**
 * A freelancer opens a listing. RLS pins freelancer_id to the caller and the
 * FREELANCER role; the DB trigger enforces the 5-per-day and 20-live caps.
 */
export async function createListing(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireRole("FREELANCER");

  const parsed = listingSchema.safeParse({
    title: formData.get("title"),
    category: formData.get("category"),
    description: formData.get("description"),
    price: formData.get("price") ?? "",
    deliveryDays: formData.get("deliveryDays"),
    revisions: formData.get("revisions") ?? 1,
    includes: formData.get("includes") ?? "",
    excludes: formData.get("excludes") ?? "",
    publish: formData.get("publish") ?? undefined,
  });
  if (!parsed.success) return FAIL(firstIssue(parsed.error));
  const d = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("service_listings")
    .insert({
      freelancer_id: session.userId,
      title: d.title,
      category: d.category,
      description: d.description,
      price_kurus: d.price,
      delivery_days: d.deliveryDays,
      revisions: d.revisions,
      includes: d.includes,
      excludes: d.excludes,
      status: d.publish ? "PUBLISHED" : "DRAFT",
    })
    .select("id")
    .single();

  if (error) return FAIL(toUserMessage(error, "İlan kaydedilemedi. Günlük ilan sınırına ya da yayın sınırına takılmış olabilirsin (ücretsiz pakette 3 yayında ilan, Pro'da 20)."));

  refresh(data.id);
  return OK(d.publish ? "İlan yayında." : "Taslak kaydedildi.");
}

/** Publish, pause or return to draft. The row is only writable by its owner. */
export async function setListingStatus(formData: FormData): Promise<void> {
  await requireRole("FREELANCER");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !["DRAFT", "PUBLISHED", "PAUSED"].includes(status)) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("service_listings")
    .update({ status: status as "DRAFT" | "PUBLISHED" | "PAUSED" })
    .eq("id", id);
  if (error) console.error("[FAIL] setListingStatus", error.message);
  refresh(id);
}

/**
 * "Öne çıkar": reserve a PENDING boost (the RPC checks ownership, PUBLISHED,
 * the per-category slot cap and the daily attempt limit), then send the
 * freelancer to Polar. featured_until is only ever written by the webhook.
 */
export async function boostListing(formData: FormData): Promise<void> {
  await requireRole("FREELANCER");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const supabase = await createClient();
  const { data: boostId, error } = await supabase.rpc("create_listing_boost", {
    p_listing_id: id,
  });
  if (error || !boostId) {
    const full = error?.message.includes("no featured slots");
    redirect(`/freelancer/listings?boost=${full ? "full" : "error"}`);
  }

  let url: string;
  try {
    url = await createListingBoostCheckout(boostId);
  } catch (e) {
    console.error("[FAIL] boostListing checkout", e);
    redirect("/freelancer/listings?boost=error");
  }
  // External Polar URL (or the local mock path): not a typed app route.
  redirect(url as Route);
}
