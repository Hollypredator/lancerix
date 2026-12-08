"use server";

import { revalidatePath } from "next/cache";
import type { Route } from "next";
import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth/session";
import { FAIL, firstIssue, OK, toUserMessage, type FormState } from "@/lib/forms";
import { createProfileBoostCheckout } from "@/lib/polar";
import { createClient } from "@/lib/supabase/server";
import { referenceSchema, startingPriceSchema } from "@/lib/validations/directory";

function refresh(publicId?: string) {
  revalidatePath("/freelancer/profile");
  revalidatePath("/freelancerlar");
  revalidatePath("/");
  if (publicId) revalidatePath(`/freelancerlar/${publicId}`);
}

/** Adds one reference project. The DB enforces the free 3 / Pro 20 limit. */
export async function addReference(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireRole("FREELANCER");

  const parsed = referenceSchema.safeParse({
    title: formData.get("title") ?? "",
    description: formData.get("description") ?? "",
    url: formData.get("url") ?? "",
    year: formData.get("year") ?? "",
  });
  if (!parsed.success) return FAIL(firstIssue(parsed.error));

  const supabase = await createClient();
  const { error } = await supabase.from("profile_references").insert({
    freelancer_id: session.userId,
    title: parsed.data.title,
    description: parsed.data.description,
    url: parsed.data.url,
    year: parsed.data.year,
  });
  if (error) {
    return FAIL(
      toUserMessage(
        error,
        "Referans eklenemedi. Ücretsiz pakette 3 referans projesi eklenebilir, Pro'da 20.",
      ),
    );
  }

  refresh(session.publicId);
  return OK("Referans projesi eklendi.");
}

export async function deleteReference(formData: FormData): Promise<void> {
  const session = await requireRole("FREELANCER");
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const supabase = await createClient();
  const { error } = await supabase.from("profile_references").delete().eq("id", id);
  if (error) console.error("[FAIL] deleteReference", error.message);
  refresh(session.publicId);
}

/**
 * Put the profile in the public directory, or take it out. The DB trigger
 * refuses a profile without a headline, a bio, a service and one reference.
 */
export async function setListed(formData: FormData): Promise<void> {
  const session = await requireRole("FREELANCER");
  const listed = String(formData.get("listed") ?? "") === "true";
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ is_listed: listed })
    .eq("id", session.userId);
  if (error) {
    console.error("[FAIL] setListed", error.message);
    redirect("/freelancer/profile?listed=incomplete");
  }
  refresh(session.publicId);
  redirect(`/freelancer/profile?listed=${listed ? "on" : "off"}`);
}

/** "Öne çıkar": reserve a PENDING boost, then send the freelancer to Polar. */
export async function boostProfile(): Promise<void> {
  await requireRole("FREELANCER");
  const supabase = await createClient();
  const { data: boostId, error } = await supabase.rpc("create_profile_boost");
  if (error || !boostId) {
    const key = error?.message.includes("no featured slots")
      ? "full"
      : error?.message.includes("only a listed profile")
        ? "unlisted"
        : "error";
    redirect(`/freelancer/profile?boost=${key}`);
  }

  let url: string;
  try {
    url = await createProfileBoostCheckout(boostId);
  } catch (e) {
    console.error("[FAIL] boostProfile checkout", e);
    redirect("/freelancer/profile?boost=error");
  }
  redirect(url as Route);
}

/** Optional "başlangıç fiyatı" hint on the profile; empty clears it. */
export async function saveStartingPrice(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireRole("FREELANCER");
  const parsed = startingPriceSchema.safeParse(formData.get("price") ?? "");
  if (!parsed.success) return FAIL(firstIssue(parsed.error));

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ starting_price_kurus: parsed.data })
    .eq("id", session.userId);
  if (error) return FAIL(toUserMessage(error, "Fiyat kaydedilemedi."));

  refresh(session.publicId);
  return OK(parsed.data === null ? "Başlangıç fiyatı kaldırıldı." : "Başlangıç fiyatı kaydedildi.");
}
