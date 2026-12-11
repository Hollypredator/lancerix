import "server-only";

import { randomUUID } from "node:crypto";

import sharp, { type ResizeOptions } from "sharp";

import {
  isPresetPath,
  MAX_IMAGE_BYTES,
  PROFILE_MEDIA_BUCKET,
  sniffImageType,
  type MediaKind,
} from "@/lib/profile-media";
import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

export type UploadResult =
  { ok: true; path: string } | { ok: false; error: string };

/** A form file field: null when the user picked nothing. */
export function pickedFile(value: FormDataEntryValue | null): File | null {
  return value instanceof File && value.size > 0 ? value : null;
}

/**
 * Output size per kind. Avatar is a square crop, cover a 3:1 crop. Reference
 * images keep their aspect ratio (a phone screenshot stays tall) and are only
 * shrunk to fit.
 */
const RESIZE: Record<MediaKind, ResizeOptions> = {
  avatar: { width: 512, height: 512, fit: "cover", position: "attention" },
  cover: { width: 1800, height: 600, fit: "cover", position: "attention" },
  ref: { width: 1600, height: 2400, fit: "inside", withoutEnlargement: true },
};

/** Converts any accepted image to a stripped, resized WebP. */
export async function toWebp(
  bytes: Uint8Array,
  kind: MediaKind,
): Promise<Buffer> {
  return sharp(bytes, { limitInputPixels: 50_000_000 })
    .rotate() // apply EXIF orientation before metadata is dropped
    .resize(RESIZE[kind])
    .webp({ quality: 80, effort: 4 })
    .toBuffer();
}

/**
 * Uploads one image into the caller's own folder with the caller's session
 * (Storage RLS only lets a user write under their public_id). The input type
 * is checked by magic bytes; the stored file is always WebP.
 */
export async function uploadProfileImage(
  supabase: Supabase,
  publicId: string,
  kind: MediaKind,
  file: File,
): Promise<UploadResult> {
  if (file.size > MAX_IMAGE_BYTES)
    return { ok: false, error: "Görsel en fazla 8 MB olabilir." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!sniffImageType(bytes)) {
    return {
      ok: false,
      error: "Yalnızca JPG, PNG veya WebP görsel yükleyebilirsin.",
    };
  }

  let webp: Buffer;
  try {
    webp = await toWebp(bytes, kind);
  } catch (e) {
    console.error("[FAIL] toWebp", e);
    return { ok: false, error: "Görsel okunamadı. Başka bir dosya dene." };
  }

  const path = `${publicId}/${kind}-${randomUUID()}.webp`;
  const { error } = await supabase.storage
    .from(PROFILE_MEDIA_BUCKET)
    .upload(path, webp, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: false,
    });
  if (error) {
    console.error("[FAIL] uploadProfileImage", error.message);
    return { ok: false, error: "Görsel yüklenemedi. Biraz sonra tekrar dene." };
  }
  return { ok: true, path };
}

/** Best effort: a leftover file costs storage, never correctness. */
export async function removeProfileImage(
  supabase: Supabase,
  path: string | null | undefined,
): Promise<void> {
  // Ready-made covers are app assets, not Storage objects.
  if (!path || isPresetPath(path)) return;
  const { error } = await supabase.storage
    .from(PROFILE_MEDIA_BUCKET)
    .remove([path]);
  if (error) console.error("[FAIL] removeProfileImage", error.message);
}
