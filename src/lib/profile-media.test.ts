/**
 * Profile media (migration 20261210020000): link parsing, YouTube ids, paths,
 * WebP conversion, and the SQL guards read as text.
 */
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import sharp from "sharp";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  asImageFrame,
  introVideoSchema,
  COVER_PRESETS,
  coverPresetPath,
  mediaUrl,
  parseSocialLinks,
  parseYoutubeId,
  sniffImageType,
  socialKindOf,
  socialLinksSchema,
} from "@/lib/profile-media";
import { toWebp } from "@/lib/profile-media-server";

const SQL = readFileSync(
  fileURLToPath(
    new URL("../../supabase/migrations/20261210020000_profile_media_links.sql", import.meta.url),
  ),
  "utf8",
)
  .split("\n")
  .map((l) => l.replace(/--.*$/, ""))
  .join("\n");

describe("parseYoutubeId", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["youtube.com/watch?v=dQw4w9WgXcQ&t=10s", "dQw4w9WgXcQ"],
    ["https://youtu.be/dQw4w9WgXcQ?si=abc", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/shorts/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://m.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    [
      '<iframe width="560" src="https://www.youtube.com/embed/dQw4w9WgXcQ?si=x" title="YouTube"></iframe>',
      "dQw4w9WgXcQ",
    ],
  ])("%s", (input, id) => {
    expect(parseYoutubeId(input)).toBe(id);
  });

  it("rejects other hosts and bad ids", () => {
    expect(parseYoutubeId("https://vimeo.com/123")).toBeNull();
    expect(parseYoutubeId("https://evil.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(parseYoutubeId("https://youtube.com/watch?v=short")).toBeNull();
    expect(parseYoutubeId("javascript:alert(1)")).toBeNull();
  });

  it("empty clears the intro video", () => {
    expect(introVideoSchema.parse("  ")).toBeNull();
    expect(introVideoSchema.safeParse("hello").success).toBe(false);
  });
});

describe("social links", () => {
  it("detects platforms, upgrades to https and drops duplicates", () => {
    const links = socialLinksSchema.parse(
      "behance.net/ayse\nhttp://www.instagram.com/ayse\n\nhttps://www.behance.net/ayse\nhttps://ayse.design",
    );
    expect(links).toEqual([
      { kind: "behance", url: "https://behance.net/ayse" },
      { kind: "instagram", url: "https://www.instagram.com/ayse" },
      { kind: "behance", url: "https://www.behance.net/ayse" },
      { kind: "other", url: "https://ayse.design/" },
    ]);
  });

  it("does not take a lookalike host for a platform", () => {
    expect(socialKindOf("https://notbehance.net/x")).toBe("other");
    expect(socialKindOf("https://tr.linkedin.com/in/x")).toBe("linkedin");
  });

  it("caps the list at 8 and rejects garbage", () => {
    const nine = Array.from({ length: 9 }, (_, i) => `https://site${i}.com`).join("\n");
    expect(socialLinksSchema.safeParse(nine).success).toBe(false);
    expect(socialLinksSchema.safeParse("not a url").success).toBe(false);
  });

  it("reads the jsonb column defensively", () => {
    expect(
      parseSocialLinks([
        { kind: "github", url: "https://github.com/a" },
        { kind: "evil", url: "https://x.com" },
        { kind: "x", url: "javascript:alert(1)" },
        "nope",
      ]),
    ).toEqual([{ kind: "github", url: "https://github.com/a" }]);
    expect(parseSocialLinks(null)).toEqual([]);
  });
});

describe("media paths", () => {
  it("only builds URLs for our own webp paths", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    expect(mediaUrl("AB12CD34/avatar-0f3e.webp")).toContain("/storage/v1/object/public/profile-media/");
    expect(mediaUrl("AB12CD34/avatar-0f3e.png")).toBeNull();
    expect(mediaUrl("../x/avatar-1.webp")).toBeNull();
    expect(mediaUrl(null)).toBeNull();
  });

  it("frames fall back to none", () => {
    expect(asImageFrame("phone")).toBe("phone");
    expect(asImageFrame("tablet")).toBe("none");
  });
});

describe("image conversion", () => {
  it("sniffs by magic bytes, not by name", async () => {
    const png = await sharp({ create: { width: 4, height: 4, channels: 3, background: "#f00" } })
      .png()
      .toBuffer();
    expect(sniffImageType(new Uint8Array(png))).toBe("image/png");
    expect(sniffImageType(new TextEncoder().encode("<svg></svg>"))).toBeNull();
  });

  it("stores a square 512 WebP avatar and a 3:1 cover", async () => {
    const jpg = await sharp({ create: { width: 2000, height: 1200, channels: 3, background: "#09f" } })
      .jpeg()
      .toBuffer();
    const avatar = await sharp(await toWebp(new Uint8Array(jpg), "avatar")).metadata();
    expect([avatar.format, avatar.width, avatar.height]).toEqual(["webp", 512, 512]);
    const cover = await sharp(await toWebp(new Uint8Array(jpg), "cover")).metadata();
    expect([cover.format, cover.width, cover.height]).toEqual(["webp", 1800, 600]);
  });

  it("keeps a tall phone screenshot tall and never enlarges", async () => {
    const shot = await sharp({ create: { width: 390, height: 844, channels: 3, background: "#222" } })
      .png()
      .toBuffer();
    const out = await sharp(await toWebp(new Uint8Array(shot), "ref")).metadata();
    expect([out.format, out.width, out.height]).toEqual(["webp", 390, 844]);
  });
});

describe("profile media migration", () => {
  it("bucket accepts only webp, 3 MB", () => {
    expect(SQL).toMatch(/array\['image\/webp'\]/);
    expect(SQL).toMatch(/3145728/);
  });

  it("storage writes are limited to the caller's public_id folder", () => {
    for (const op of ["insert", "update", "delete"]) {
      expect(SQL).toMatch(new RegExp(`profile_media_${op}_own on storage\.objects`));
    }
    expect(SQL).toMatch(/\(storage\.foldername\(name\)\)\[1\] = public\.my_public_id\(\)/);
  });

  it("stored paths are checked against the owner's folder", () => {
    expect(SQL).toMatch(/media path must be in the owner''s folder/);
    expect(SQL).toMatch(/before insert or update of avatar_path, cover_path on public\.profiles/);
    expect(SQL).toMatch(/before insert or update of image_path on public\.profile_references/);
  });

  it("public reads expose paths and the video id, never uuids", () => {
    expect(SQL).toMatch(/p\.avatar_path,\s*p\.social_links,\s*p\.cover_path,\s*p\.intro_video_id/);
    expect(SQL).toMatch(/intro_video_id ~ '\^\[A-Za-z0-9_-\]\{11\}\$'/);
    expect(SQL).not.toMatch(/returns table \([^)]*\bid uuid/);
  });
});

describe("ready-made covers", () => {
  it("maps a known preset to its shipped asset and rejects unknown ones", () => {
    expect(mediaUrl("preset:yazilim")).toBe("/covers/preset-yazilim.webp");
    expect(mediaUrl("preset:nope")).toBeNull();
    expect(mediaUrl("preset:../x")).toBeNull();
  });

  it("every preset has an image on disk and is allowed by the SQL guard", () => {
    const sql = readFileSync(
      fileURLToPath(new URL("../../supabase/migrations/20261211030000_cover_presets.sql", import.meta.url)),
      "utf8",
    );
    for (const p of COVER_PRESETS) {
      const file = fileURLToPath(new URL(`../../public/covers/preset-${p.id}.webp`, import.meta.url));
      expect(() => readFileSync(file)).not.toThrow();
      expect(sql).toContain(`'preset:${p.id}'`);
    }
  });
});

describe("cover_path column constraint", () => {
  // Every migration that (re)defines the constraint, in order; the last wins.
  const dir = fileURLToPath(new URL("../../supabase/migrations/", import.meta.url));
  const patterns = readdirSync(dir)
    .sort()
    .flatMap((f) => [
      ...readFileSync(dir + f, "utf8").matchAll(/cover_path\s*~\s*'([^']+)'/g),
    ])
    .map((m) => new RegExp(m[1]!));
  const allowed = patterns.at(-1)!;

  it("accepts every ready-made cover", () => {
    for (const p of COVER_PRESETS) expect(coverPresetPath(p.id)).toMatch(allowed);
  });

  it("still accepts uploads and rejects unknown presets", () => {
    expect("Ab12/cover-9f-1.webp").toMatch(allowed);
    expect("preset:yok").not.toMatch(allowed);
    expect("preset:yazilim/../x").not.toMatch(allowed);
  });
});
