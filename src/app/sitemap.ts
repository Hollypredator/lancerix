import type { MetadataRoute } from "next";

import { getDirectory } from "@/lib/data/freelancers";
import { appUrl } from "@/lib/env.server";
import { BLOG_POSTS } from "@/lib/marketing/blog-posts";
import { SERVICE_PAGES, servicePagePath } from "@/lib/marketing/service-pages";
import {
  PUBLIC_ROUTES,
  type Locale,
  type PublicRouteId,
} from "@/lib/i18n/config";
import { GUIDE_DELIVERY_ACCEPTANCE_COPY } from "@/lib/i18n/dictionaries/guide-teslim-kabul";
import { GUIDE_MUSTERI_ODEMEZSE_COPY } from "@/lib/i18n/dictionaries/guide-musteri-odemezse";
import { GUIDE_QA_VERIFICATION_COPY } from "@/lib/i18n/dictionaries/guide-qa-nedir";
import { GUIDE_SIRKETSIZ_KORUNMA_COPY } from "@/lib/i18n/dictionaries/guide-sirketsiz-korunma";
import { GUVEN_MIMARISI_COPY } from "@/lib/i18n/dictionaries/guide-guven-mimarisi";

/**
 * The five PUBLIC_ROUTES ids backed by a GuideCopy dictionary carry a real,
 * hand-edited `updated` date (see guide-shared.ts) -- read it instead of
 * stamping every URL with the build timestamp, which is what this file did
 * before and which makes lastmod worthless to a crawler (a date that is
 * always "today" for every page, changed or not, is a signal search engines
 * are documented to discount). Routes with no editorial date (home, terms,
 * roadmap) keep the build-time fallback; there is no dishonesty either way,
 * since the fallback never claims a specific edit date, just "as of this
 * deploy".
 */
const GUIDE_UPDATED: Partial<Record<PublicRouteId, Record<Locale, string>>> = {
  guideDeliveryAcceptance: {
    tr: GUIDE_DELIVERY_ACCEPTANCE_COPY.tr.updated,
    en: GUIDE_DELIVERY_ACCEPTANCE_COPY.en.updated,
  },
  guideQaVerification: {
    tr: GUIDE_QA_VERIFICATION_COPY.tr.updated,
    en: GUIDE_QA_VERIFICATION_COPY.en.updated,
  },
  trustArchitecture: {
    tr: GUVEN_MIMARISI_COPY.tr.updated,
    en: GUVEN_MIMARISI_COPY.en.updated,
  },
  guideNoCompanyProtection: {
    tr: GUIDE_SIRKETSIZ_KORUNMA_COPY.tr.updated,
    en: GUIDE_SIRKETSIZ_KORUNMA_COPY.en.updated,
  },
  guideClientNonPayment: {
    tr: GUIDE_MUSTERI_ODEMEZSE_COPY.tr.updated,
    en: GUIDE_MUSTERI_ODEMEZSE_COPY.en.updated,
  },
  casesHub: {
    tr: "2026-10-08",
    en: "2026-10-08",
  },
  caseStudy: {
    tr: "2026-10-08",
    en: "2026-10-08",
  },
  caseStudyFintech: {
    tr: "2026-10-08",
    en: "2026-10-08",
  },
  caseStudyLogistics: {
    tr: "2026-10-08",
    en: "2026-10-08",
  },
  caseStudyEcommerce: {
    tr: "2026-10-08",
    en: "2026-10-08",
  },
  deliverySeal: {
    tr: "2026-10-10",
    en: "2026-10-10",
  },
};

/**
 * Built from PUBLIC_ROUTES, the same registry the language switcher and
 * hreflang alternates already read -- add a page there and it appears here,
 * in both languages with the correct alternates, with nothing else to touch.
 *
 * Deliberately excludes per-user pages (/profile/[publicId], /report/[token]):
 * a static sitemap enumerating those would mean crawling every user's
 * account to build it, which is not what this file is for. /report/ornek is
 * the one exception -- a single static page, Turkish-only like every other
 * /report route, so it is listed by hand rather than earning its own
 * PUBLIC_ROUTES/language-switcher entry for one URL.
 */
// The directory read uses the cookie-aware Supabase client, which cannot run at
// build time; render on request and let the CDN cache it for an hour.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = appUrl();
  const buildTime = new Date();

  // Marketplace-only (2026-12-09): guides, case studies, seal and roadmap
  // pages keep their URLs but are no longer advertised to crawlers.
  const INDEXED_ROUTES: readonly PublicRouteId[] = ["home", "terms", "about"];
  const fromPublicRoutes = (
    Object.entries(PUBLIC_ROUTES) as [
      PublicRouteId,
      (typeof PUBLIC_ROUTES)[PublicRouteId],
    ][]
  )
    .filter(([id]) => INDEXED_ROUTES.includes(id))
    .flatMap(([id, route]) => {
      const languages = {
        tr: `${base}${route.tr}`,
        en: `${base}${route.en}`,
      };
      const updated = GUIDE_UPDATED[id];

      return [
        {
          url: languages.tr,
          lastModified: updated ? new Date(updated.tr) : buildTime,
          alternates: { languages },
        },
        {
          url: languages.en,
          lastModified: updated ? new Date(updated.en) : buildTime,
          alternates: { languages },
        },
      ];
    });

  // The freelancer directory is Turkish-only and dynamic: the hub plus each
  // listed profile (first pages only, 24 each). A read failure must never take
  // the whole sitemap down, so it degrades to the hub alone.
  const listingUrls: MetadataRoute.Sitemap = [
    { url: `${base}/freelancerlar`, lastModified: buildTime },
  ];
  try {
    for (let page = 1; page <= 10; page++) {
      const { items, hasMore } = await getDirectory(null, page);
      for (const f of items) {
        listingUrls.push({
          url: `${base}/freelancerlar/${f.publicId}`,
          lastModified: buildTime,
        });
      }
      if (!hasMore) break;
    }
  } catch (error) {
    console.error("[sitemap] freelancer directory unavailable", error);
  }

  // Service landing pages and the blog: Turkish-only, static copy.
  const marketingUrls: MetadataRoute.Sitemap = [
    { url: `${base}/hizmetler`, lastModified: buildTime },
    ...SERVICE_PAGES.map((p) => ({
      url: `${base}${servicePagePath(p.slug)}`,
      lastModified: buildTime,
    })),
    {
      url: `${base}/blog`,
      lastModified: new Date(
        BLOG_POSTS.map((p) => p.updated).sort().at(-1) ?? buildTime.toISOString(),
      ),
    },
    ...BLOG_POSTS.map((p) => ({
      url: `${base}/blog/${p.slug}`,
      lastModified: new Date(p.updated),
    })),
  ];

  return [...fromPublicRoutes, ...marketingUrls, ...listingUrls];
}
