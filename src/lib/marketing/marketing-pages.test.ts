import { describe, expect, it } from "vitest";

import { BLOG_POSTS } from "@/lib/marketing/blog-posts";
import { jsonLdScript } from "@/lib/marketing/json-ld";
import {
  relatedServicePages,
  SERVICE_PAGES,
  servicePageBySlug,
  servicePageForService,
} from "@/lib/marketing/service-pages";
import { SERVICE_CATALOG, serviceCategory } from "@/lib/validations/services";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const catalogValues = Object.values(SERVICE_CATALOG).flatMap((g) => g.items.map((i) => i.value));

describe("service landing pages", () => {
  it("cover every catalog service exactly once", () => {
    expect(SERVICE_PAGES.map((p) => p.service).sort()).toEqual([...catalogValues].sort());
  });

  it("have unique, URL-safe slugs", () => {
    const slugs = SERVICE_PAGES.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(SLUG);
  });

  it("have unique H1s and enough unique copy to not be a template", () => {
    const h1s = SERVICE_PAGES.map((p) => p.h1);
    expect(new Set(h1s).size).toBe(h1s.length);
    const intros = SERVICE_PAGES.map((p) => p.intro);
    expect(new Set(intros).size).toBe(intros.length);
    for (const p of SERVICE_PAGES) {
      expect(p.keywords.length).toBeGreaterThanOrEqual(3);
      expect(p.deliverables.length).toBeGreaterThanOrEqual(3);
      expect(p.brief.length).toBeGreaterThanOrEqual(3);
      expect(p.priceFactors.length).toBeGreaterThanOrEqual(2);
      expect(p.faqs.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("never quote a price (prices come from the freelancer's quote)", () => {
    const text = JSON.stringify(SERVICE_PAGES) + JSON.stringify(BLOG_POSTS);
    expect(text).not.toMatch(/(₺|\bTL\b|\$|€)\s?\d|\d[\d.]*\s?(₺|TL|lira)\b/i);
  });

  it("look up by slug and by service, and relate within a category", () => {
    const logo = servicePageBySlug("logo-tasarimi");
    expect(logo?.service).toBe("logo_tasarim");
    expect(servicePageForService("logo_tasarim")?.slug).toBe("logo-tasarimi");
    expect(servicePageBySlug("yok-boyle-bir-sayfa")).toBeNull();
    for (const r of relatedServicePages(logo!)) {
      expect(serviceCategory(r.service)).toBe("DESIGN");
      expect(r.slug).not.toBe("logo-tasarimi");
    }
  });
});

describe("blog posts", () => {
  it("have unique slugs, valid dates and an answer-first summary", () => {
    const slugs = BLOG_POSTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const p of BLOG_POSTS) {
      expect(p.slug).toMatch(SLUG);
      expect(Number.isNaN(Date.parse(p.published))).toBe(false);
      expect(p.updated >= p.published).toBe(true);
      expect(p.description.length).toBeLessThanOrEqual(170);
      expect(p.answer.length).toBeGreaterThan(80);
      expect(p.sections.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("only link to service pages that exist", () => {
    for (const p of BLOG_POSTS) {
      for (const s of p.services) expect(servicePageBySlug(s), `${p.slug} -> ${s}`).not.toBeNull();
    }
  });
});

describe("jsonLdScript", () => {
  it("cannot close the surrounding script tag", () => {
    expect(jsonLdScript({ x: "</script><script>alert(1)</script>" })).not.toContain("</script");
  });
});
