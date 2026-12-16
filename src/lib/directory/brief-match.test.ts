import { describe, expect, it } from "vitest";

import { analyzeBrief, keywordServices, suggestTitle } from "@/lib/directory/brief-match";
import { briefSchema, catalogServicesSchema } from "@/lib/validations/directory";
import { SERVICE_CATALOG } from "@/lib/validations/services";

describe("analyzeBrief", () => {
  it("finds services through Turkish suffixes", () => {
    expect(analyzeBrief("Kafemiz için sadakat uygulaması ve yeni logomuz lazım.").services).toEqual(
      expect.arrayContaining(["mobil_uygulama", "logo_tasarim"]),
    );
  });

  it("is case-insensitive with Turkish casing", () => {
    expect(keywordServices("İNSTAGRAM HESABIMIZI YÖNETECEK BİRİ")).toContain("sosyal_medya_yonetimi");
  });

  it("matches only at word starts", () => {
    const found = keywordServices("Kompozisyon ödevi için happy bir metin");
    expect(found).not.toContain("web_sitesi_kurulumu");
    expect(found).not.toContain("mobil_uygulama");
  });

  it("returns at most 3 services, most hits first", () => {
    const found = keywordServices(
      "Logo, logo ve yine logo. Ayrıca instagram, web sitesi, çeviri ve blog yazısı.",
    );
    expect(found).toHaveLength(3);
    expect(found[0]).toBe("logo_tasarim");
  });

  it("returns source none and the first sentence as title when nothing matches", () => {
    const r = analyzeBrief("Bir konuda yardıma ihtiyacım var, detayları konuşalım.");
    expect(r).toEqual({
      services: [],
      source: "none",
      title: "Bir konuda yardıma ihtiyacım var, detayları konuşalım.",
    });
  });

  it("marks keyword hits with source keywords", () => {
    expect(analyzeBrief("Şirketimiz için yeni bir logo tasarımı istiyoruz.").source).toBe("keywords");
  });

  it("finds every catalog service from its own label", () => {
    for (const group of Object.values(SERVICE_CATALOG)) {
      for (const item of group.items) {
        expect(keywordServices(`${item.label} lazım, detaylar şöyle`), item.value).toContain(item.value);
      }
    }
  });
});

describe("suggestTitle", () => {
  it("cuts at a word boundary within 80 chars", () => {
    const long = Array.from({ length: 40 }, (_, i) => `kelime${i}`).join(" ");
    const title = suggestTitle(long);
    expect(title.length).toBeLessThanOrEqual(80);
    expect(title.endsWith(" ")).toBe(false);
    expect(long.startsWith(title)).toBe(true);
    expect(long[title.length]).toBe(" ");
  });

  it("uses the first sentence", () => {
    expect(suggestTitle("Online mağaza lazım. 40 ürün var.")).toBe("Online mağaza lazım.");
  });
});

describe("brief validation", () => {
  it("drops unknown and duplicate services, keeps at most 3", () => {
    expect(catalogServicesSchema.parse(["seo", "seo", "x"])).toEqual(["seo"]);
    expect(catalogServicesSchema.parse(["seo", "ceviri", "blog_icerigi", "logo_tasarim"])).toHaveLength(3);
  });

  it("accepts 20 to 1000 characters", () => {
    expect(briefSchema.safeParse("a".repeat(19)).success).toBe(false);
    expect(briefSchema.safeParse("a".repeat(20)).success).toBe(true);
    expect(briefSchema.safeParse("a".repeat(1000)).success).toBe(true);
    expect(briefSchema.safeParse("a".repeat(1001)).success).toBe(false);
  });
});
