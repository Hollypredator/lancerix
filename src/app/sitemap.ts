import type { MetadataRoute } from "next";

import { getDirectory } from "@/lib/data/freelancers";
import { indexableServices, servicePath } from "@/lib/directory/service-pages";
import { serviceCategory } from "@/lib/validations/services";
import { appUrl } from "@/lib/env.server";
import {
  PUBLIC_ROUTES,
  type PublicRouteId,
} from "@/lib/i18n/config";

/**
 * Built from PUBLIC_ROUTES, the same registry the language switcher and
 * hreflang alternates already read -- add a page there and it appears here,
 * in both languages with the correct alternates, with nothing else to touch.
 *
 * Deliberately excludes per-user pages (/profile/[publicId]):
 * a static sitemap enumerating those would mean crawling every user's
 * account to build it, which is not what this file is for.
 */
// The directory read uses the cookie-aware Supabase client, which cannot run at
// build time; render on request and let the CDN cache it for an hour.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = appUrl();
  const buildTime = new Date();

  const INDEXED_ROUTES: readonly PublicRouteId[] = ["home", "terms", "about"];
  const fromPublicRoutes = (
    Object.entries(PUBLIC_ROUTES) as [
      PublicRouteId,
      (typeof PUBLIC_ROUTES)[PublicRouteId],
    ][]
  )
    .filter(([id]) => INDEXED_ROUTES.includes(id))
    .flatMap(([, route]) => {
      const languages = {
        tr: `${base}${route.tr}`,
        en: `${base}${route.en}`,
      };
      return [
        {
          url: languages.tr,
          lastModified: buildTime,
          alternates: { languages },
        },
        {
          url: languages.en,
          lastModified: buildTime,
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
  // Service landing pages are listed only once enough freelancers offer the
  // service; below that the page is noindex (see freelancerlar/hizmet/[slug]).
  const listedFreelancers: { services: string[] }[] = [];
  try {
    for (let page = 1; page <= 10; page++) {
      const { items, hasMore } = await getDirectory(null, page);
      for (const f of items) {
        listedFreelancers.push(f);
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

  try {
    for (let page = 1; page <= 10; page++) {
      const { items, hasMore } = await getDirectory(null, page, null, true);
      if (page === 1 && items.length > 0) {
        listingUrls.push({ url: `${base}/ajanslar`, lastModified: buildTime });
      }
      for (const f of items) {
        listingUrls.push({ url: `${base}/freelancerlar/${f.publicId}`, lastModified: buildTime });
      }
      if (!hasMore) break;
    }
  } catch (error) {
    console.error("[sitemap] agency directory unavailable", error);
  }

  const serviceUrls: MetadataRoute.Sitemap = indexableServices(listedFreelancers)
    .filter((s) => serviceCategory(s))
    .map((s) => ({ url: `${base}${servicePath(s)}`, lastModified: buildTime }));

  return [
    ...fromPublicRoutes,
    ...listingUrls,
    ...serviceUrls,
    { url: `${base}/freelancerlar/siralama-politikasi`, lastModified: new Date("2026-12-13") },
    { url: `${base}/kvkk`, lastModified: new Date("2026-12-17") },
    { url: `${base}/cerez-politikasi`, lastModified: new Date("2026-12-18") },
  ];
}
