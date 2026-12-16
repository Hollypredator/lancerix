"use server";

import { revalidatePath } from "next/cache";
import type { Route } from "next";
import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth/session";
import {
  FAIL,
  firstIssue,
  OK,
  toUserMessage,
  type FormState,
} from "@/lib/forms";
import { createProfileBoostCheckout } from "@/lib/polar";
import {
  asImageFrame,
  coverPresetPath,
  introVideoSchema,
  isCoverPresetId,
  socialLinksSchema,
} from "@/lib/profile-media";
import {
  pickedFile,
  removeProfileImage,
  uploadProfileImage,
} from "@/lib/profile-media-server";
import { createClient } from "@/lib/supabase/server";
import {
  agencySettingsSchema,
  referenceSchema,
  startingPriceSchema,
} from "@/lib/validations/directory";
import { SERVICE_LABEL } from "@/lib/validations/services";

function refresh(publicId?: string) {
  revalidatePath("/freelancer/profile");
  revalidatePath("/freelancerlar");
  revalidatePath("/ajanslar");
  revalidatePath("/");
  if (publicId) revalidatePath(`/freelancerlar/${publicId}`);
}

/**
 * Adds one reference project, with an optional cover image. The DB enforces
 * the free 3 / Pro 20 limit; an image uploaded for a refused insert is removed.
 */
export async function addReference(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireRole("FREELANCER");

  const parsed = referenceSchema.safeParse({
    title: formData.get("title") ?? "",
    description: formData.get("description") ?? "",
    url: formData.get("url") ?? "",
    year: formData.get("year") ?? "",
  });
  if (!parsed.success) return FAIL(firstIssue(parsed.error));

  const supabase = await createClient();

  let imagePath: string | null = null;
  const file = pickedFile(formData.get("image"));
  if (file) {
    const uploaded = await uploadProfileImage(
      supabase,
      session.publicId,
      "ref",
      file,
    );
    if (!uploaded.ok) return FAIL(uploaded.error);
    imagePath = uploaded.path;
  }

  const { error } = await supabase.from("profile_references").insert({
    freelancer_id: session.userId,
    title: parsed.data.title,
    description: parsed.data.description,
    url: parsed.data.url,
    year: parsed.data.year,
    image_path: imagePath,
    image_frame: imagePath ? asImageFrame(formData.get("frame")) : "none",
  });
  if (error) {
    await removeProfileImage(supabase, imagePath);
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
  const { data, error } = await supabase
    .from("profile_references")
    .delete()
    .eq("id", id)
    .eq("freelancer_id", session.userId)
    .select("image_path")
    .maybeSingle();
  if (error) console.error("[FAIL] deleteReference", error.message);
  else await removeProfileImage(supabase, data?.image_path);
  refresh(session.publicId);
}

/**
 * Stars one reference as the showcase work for one of the freelancer's
 * specialties (an empty service removes the star). The RPC moves a previous
 * star on that specialty to this reference in one step.
 */
export async function setReferenceShowcase(formData: FormData): Promise<void> {
  const session = await requireRole("FREELANCER");
  const id = String(formData.get("id") ?? "");
  const service = String(formData.get("service") ?? "");
  if (!id || (service && !(service in SERVICE_LABEL))) return;
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_reference_showcase", {
    p_reference_id: id,
    p_service: service || null,
  });
  if (error) console.error("[FAIL] setReferenceShowcase", error.message);
  refresh(session.publicId);
}

type PhotoKind = "avatar" | "cover";
const PHOTO_COLUMN = { avatar: "avatar_path", cover: "cover_path" } as const;

function photoKind(formData: FormData): PhotoKind {
  return formData.get("kind") === "cover" ? "cover" : "avatar";
}

/**
 * Replaces the profile photo or the cover photo. The upload is converted to
 * WebP; the old file is removed only after the row points at the new one.
 */
export async function uploadProfilePhoto(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireRole("FREELANCER");
  const kind = photoKind(formData);
  const column = PHOTO_COLUMN[kind];
  const file = pickedFile(formData.get("photo"));
  if (!file) return FAIL("Bir görsel seç.");

  const supabase = await createClient();
  const { data: me } = await supabase
    .from("profiles")
    .select("avatar_path, cover_path")
    .eq("id", session.userId)
    .single();

  const uploaded = await uploadProfileImage(
    supabase,
    session.publicId,
    kind,
    file,
  );
  if (!uploaded.ok) return FAIL(uploaded.error);

  const { error } = await supabase
    .from("profiles")
    .update(
      kind === "cover"
        ? { cover_path: uploaded.path }
        : { avatar_path: uploaded.path },
    )
    .eq("id", session.userId);
  if (error) {
    await removeProfileImage(supabase, uploaded.path);
    return FAIL(toUserMessage(error, "Görsel kaydedilemedi."));
  }
  await removeProfileImage(supabase, me?.[column]);

  refresh(session.publicId);
  return OK(
    kind === "cover"
      ? "Kapak fotoğrafın güncellendi."
      : "Profil fotoğrafın güncellendi.",
  );
}

/** Picks one of the ready-made covers; an uploaded cover is removed from Storage. */
export async function setCoverPreset(formData: FormData): Promise<void> {
  const session = await requireRole("FREELANCER");
  const id = formData.get("preset");
  if (!isCoverPresetId(id)) return;

  const supabase = await createClient();
  const { data: me } = await supabase
    .from("profiles")
    .select("cover_path")
    .eq("id", session.userId)
    .single();
  const { error } = await supabase
    .from("profiles")
    .update({ cover_path: coverPresetPath(id) })
    .eq("id", session.userId);
  if (error) console.error("[FAIL] setCoverPreset", error.message);
  else await removeProfileImage(supabase, me?.cover_path);
  refresh(session.publicId);
}

export async function removeProfilePhoto(formData: FormData): Promise<void> {
  const session = await requireRole("FREELANCER");
  const column = PHOTO_COLUMN[photoKind(formData)];
  const supabase = await createClient();
  const { data: me } = await supabase
    .from("profiles")
    .select("avatar_path, cover_path")
    .eq("id", session.userId)
    .single();
  const { error } = await supabase
    .from("profiles")
    .update(
      column === "cover_path" ? { cover_path: null } : { avatar_path: null },
    )
    .eq("id", session.userId);
  if (error) console.error("[FAIL] removeProfilePhoto", error.message);
  else await removeProfileImage(supabase, me?.[column]);
  refresh(session.publicId);
}

/** Intro video: a YouTube link or embed code; only the video id is stored. */
export async function saveIntroVideo(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireRole("FREELANCER");
  const parsed = introVideoSchema.safeParse(formData.get("video") ?? "");
  if (!parsed.success) return FAIL(firstIssue(parsed.error));

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ intro_video_id: parsed.data })
    .eq("id", session.userId);
  if (error) return FAIL(toUserMessage(error, "Video kaydedilemedi."));

  refresh(session.publicId);
  return OK(
    parsed.data ? "Tanıtım videon kaydedildi." : "Tanıtım videosu kaldırıldı.",
  );
}

/** Behance, Dribbble, Instagram ...: one URL per line, platform detected by host. */
export async function saveSocialLinks(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireRole("FREELANCER");
  const parsed = socialLinksSchema.safeParse(formData.get("links") ?? "");
  if (!parsed.success) return FAIL(firstIssue(parsed.error));

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ social_links: parsed.data })
    .eq("id", session.userId);
  if (error) return FAIL(toUserMessage(error, "Bağlantılar kaydedilemedi."));

  refresh(session.publicId);
  return OK(
    parsed.data.length === 0
      ? "Bağlantılar kaldırıldı."
      : "Bağlantıların kaydedildi.",
  );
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
export async function saveStartingPrice(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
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
  return OK(
    parsed.data === null
      ? "Başlangıç fiyatı kaldırıldı."
      : "Başlangıç fiyatı kaydedildi.",
  );
}

/** Freelancer or agency: decides which public directory lists this profile. */
export async function saveProfileKind(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireRole("FREELANCER");

  const parsed = agencySettingsSchema.safeParse({
    kind: formData.get("kind") ?? "",
    teamSize: formData.get("teamSize") ?? "",
  });
  if (!parsed.success) return FAIL("Profil türünü listeden seç.");

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update(parsed.data)
    .eq("id", session.userId);
  if (error) return FAIL(toUserMessage(error, "Profil türü kaydedilemedi."));

  refresh(session.publicId);
  return OK(
    parsed.data.is_agency
      ? "Kaydedildi. Profilin yayındaysa Ajanslar listesinde görünür."
      : "Kaydedildi. Profilin yayındaysa Freelancer'lar listesinde görünür.",
  );
}
