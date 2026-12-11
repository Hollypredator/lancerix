import { z } from "zod";

/**
 * Profile photo, reference project images and social links.
 *
 * Images live in the public Storage bucket `profile-media` under
 * `<public_id>/avatar-<uuid>.<ext>` or `<public_id>/ref-<uuid>.<ext>`
 * (migration 20261210020000). The DB stores the path; this file turns it into
 * a public URL. Isomorphic: no server-only imports.
 */

export const PROFILE_MEDIA_BUCKET = "profile-media";
/** What a user may upload; the server converts it to WebP and shrinks it. */
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export type ImageMime = "image/jpeg" | "image/png" | "image/webp";
export type MediaKind = "avatar" | "cover" | "ref";

const PATH_RE = /^[A-Za-z0-9]+\/(avatar|cover|ref)-[a-z0-9-]+\.webp$/;

/** How a reference image is shown: plain, in a phone mockup or a desktop mockup. */
export const IMAGE_FRAMES = {
  none: "Düz görsel",
  phone: "Telefon (mobil uygulama)",
  desktop: "Masaüstü (web sitesi)",
} as const;
export type ImageFrame = keyof typeof IMAGE_FRAMES;
export function asImageFrame(v: unknown): ImageFrame {
  return typeof v === "string" && v in IMAGE_FRAMES
    ? (v as ImageFrame)
    : "none";
}

/**
 * YouTube video id from a watch / youtu.be / shorts / embed link, or from a
 * pasted <iframe> embed code. We only store the 11-character id and embed it
 * with youtube-nocookie: no video is hosted or proxied by us.
 */
export function parseYoutubeId(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  const src = raw.match(/src=["']([^"']+)["']/i)?.[1] ?? raw;
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(src) ? src : `https://${src}`);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, "");
  let id: string | null = null;
  if (host === "youtu.be") id = url.pathname.split("/")[1] ?? null;
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else {
      const m = url.pathname.match(/^\/(embed|shorts|live|v)\/([^/?#]+)/);
      id = m?.[2] ?? null;
    }
  }
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
}

export function youtubeEmbedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
}

/** The intro video field: empty clears it. */
export const introVideoSchema = z.string().transform((v, ctx) => {
  if (v.trim() === "") return null;
  const id = parseYoutubeId(v);
  if (!id) {
    ctx.addIssue({
      code: "custom",
      message: "Geçerli bir YouTube bağlantısı veya embed kodu yapıştır.",
    });
    return z.NEVER;
  }
  return id;
});

/**
 * Ready-made covers. They ship with the app (public/covers/preset-<id>.webp)
 * and are stored in profiles.cover_path as `preset:<id>`, so choosing one
 * needs no upload and no Storage object.
 */
export const COVER_PRESETS = [
  { id: "yazilim", label: "Yazılım" },
  { id: "kreatif", label: "Kreatif" },
  { id: "pazarlama", label: "Pazarlama" },
  { id: "danismanlik", label: "Danışmanlık" },
  { id: "mimari", label: "Mimari" },
] as const;
export type CoverPresetId = (typeof COVER_PRESETS)[number]["id"];

const PRESET_PREFIX = "preset:";

export function isCoverPresetId(v: unknown): v is CoverPresetId {
  return COVER_PRESETS.some((p) => p.id === v);
}
export function coverPresetPath(id: CoverPresetId): string {
  return `${PRESET_PREFIX}${id}`;
}
/** True for `preset:<id>` values, which are app assets, not Storage objects. */
export function isPresetPath(path: string | null | undefined): boolean {
  return typeof path === "string" && path.startsWith(PRESET_PREFIX);
}

/** Public URL for a stored media path, or null for a missing/odd path. */
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (isPresetPath(path)) {
    const id = path.slice(PRESET_PREFIX.length);
    return isCoverPresetId(id) ? `/covers/preset-${id}.webp` : null;
  }
  if (!PATH_RE.test(path)) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base.replace(/\/$/, "")}/storage/v1/object/public/${PROFILE_MEDIA_BUCKET}/${path}`;
}

// ---------------------------------------------------------------------------
// Social links
// ---------------------------------------------------------------------------

export const SOCIAL_KINDS = {
  behance: { label: "Behance", hosts: ["behance.net"] },
  dribbble: { label: "Dribbble", hosts: ["dribbble.com"] },
  instagram: { label: "Instagram", hosts: ["instagram.com"] },
  linkedin: { label: "LinkedIn", hosts: ["linkedin.com"] },
  github: { label: "GitHub", hosts: ["github.com"] },
  youtube: { label: "YouTube", hosts: ["youtube.com", "youtu.be"] },
  x: { label: "X", hosts: ["x.com", "twitter.com"] },
  tiktok: { label: "TikTok", hosts: ["tiktok.com"] },
  artstation: { label: "ArtStation", hosts: ["artstation.com"] },
  vimeo: { label: "Vimeo", hosts: ["vimeo.com"] },
  other: { label: "Bağlantı", hosts: [] },
} as const satisfies Record<
  string,
  { label: string; hosts: readonly string[] }
>;

export type SocialKind = keyof typeof SOCIAL_KINDS;
export type SocialLink = { kind: SocialKind; url: string };

export const MAX_SOCIAL_LINKS = 8;

/** Which platform a URL belongs to, by hostname (subdomains included). */
export function socialKindOf(url: string): SocialKind {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "other";
  }
  for (const [kind, def] of Object.entries(SOCIAL_KINDS) as [
    SocialKind,
    (typeof SOCIAL_KINDS)[SocialKind],
  ][]) {
    if (def.hosts.some((h: string) => host === h || host.endsWith(`.${h}`)))
      return kind;
  }
  return "other";
}

/** Short text to show for a link: the handle/path for platforms, the host otherwise. */
export function socialLinkText(link: SocialLink): string {
  try {
    const u = new URL(link.url);
    if (link.kind === "other") return u.hostname.replace(/^www\./, "");
    const path = u.pathname.replace(/\/+$/, "");
    return path && path !== "/"
      ? `${SOCIAL_KINDS[link.kind].label} ${decodeURIComponent(path)}`
      : SOCIAL_KINDS[link.kind].label;
  } catch {
    return SOCIAL_KINDS[link.kind].label;
  }
}

/**
 * The links textarea: one URL per line. A missing scheme becomes https://,
 * http:// is upgraded, duplicates are dropped, the platform is detected.
 */
export const socialLinksSchema = z.string().transform((raw, ctx) => {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const links: SocialLink[] = [];
  const seen = new Set<string>();
  for (const line of lines) {
    const withScheme = /^https?:\/\//i.test(line)
      ? line.replace(/^http:\/\//i, "https://")
      : `https://${line}`;
    let url: URL;
    try {
      url = new URL(withScheme);
    } catch {
      ctx.addIssue({
        code: "custom",
        message: `Geçersiz bağlantı: ${line.slice(0, 60)}`,
      });
      return z.NEVER;
    }
    if (
      !url.hostname.includes(".") ||
      /\s/.test(withScheme) ||
      withScheme.length > 300
    ) {
      ctx.addIssue({
        code: "custom",
        message: `Geçersiz bağlantı: ${line.slice(0, 60)}`,
      });
      return z.NEVER;
    }
    const href = url.toString();
    if (seen.has(href)) continue;
    seen.add(href);
    links.push({ kind: socialKindOf(href), url: href });
  }
  if (links.length > MAX_SOCIAL_LINKS) {
    ctx.addIssue({
      code: "custom",
      message: `En fazla ${MAX_SOCIAL_LINKS} bağlantı ekleyebilirsin.`,
    });
    return z.NEVER;
  }
  return links;
});

/** Reads the jsonb column defensively: anything malformed is skipped. */
export function parseSocialLinks(value: unknown): SocialLink[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((v): SocialLink[] => {
    if (!v || typeof v !== "object") return [];
    const { kind, url } = v as { kind?: unknown; url?: unknown };
    if (typeof kind !== "string" || typeof url !== "string") return [];
    if (!(kind in SOCIAL_KINDS) || !/^https:\/\/\S+$/.test(url)) return [];
    return [{ kind: kind as SocialKind, url }];
  });
}

/** Checks an uploaded file's type by its first bytes, not its claimed MIME. */
export function sniffImageType(bytes: Uint8Array): ImageMime | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    return "image/jpeg";
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  )
    return "image/png";
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}
