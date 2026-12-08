import type { Route } from "next";
import Link from "next/link";

import { getFeaturedListings, getPublicListings, type PublicListing } from "@/lib/data/listings";
import { formatKurus } from "@/lib/escrow/money";
import type { Locale } from "@/lib/i18n/config";
import {
  PROJECT_CATEGORY_INFO,
  type ProjectCategory,
} from "@/lib/validations/project-category";

const COPY = {
  tr: {
    title: "Yayındaki hizmet ilanları",
    body: "Sabit kapsam, net fiyat, belli teslim süresi. Birini seç, teklif iste.",
    all: "Tüm ilanlar",
    featured: "Öne çıkan",
    days: "gün",
    fresh: "Yeni",
    done: "tamamlanan iş",
    emptyTitle: "İlk ilanı sen aç",
    emptyBody:
      "Vitrin yayındaki gerçek ilanlardan oluşur. Profilini aç, ilanını yayınla, burada ilk sen görün.",
    emptyCta: "Ücretsiz profil aç",
  },
  en: {
    title: "Live service listings",
    body: "Fixed scope, clear price, set delivery time. Pick one and ask for a quote.",
    all: "All listings",
    featured: "Featured",
    days: "days",
    fresh: "New",
    done: "completed jobs",
    emptyTitle: "Publish the first listing",
    emptyBody:
      "The showcase is made of real published listings. Open your profile, publish a listing, and be the first one here.",
    emptyCta: "Open a free profile",
  },
} as const;

/** Featured first (paid boost), then newest; each listing once, six at most. */
async function loadShowcase(): Promise<{ items: PublicListing[]; featuredIds: Set<string> }> {
  try {
    const [featured, latest] = await Promise.all([
      getFeaturedListings(null),
      getPublicListings(null, 1),
    ]);
    const seen = new Set<string>();
    const items: PublicListing[] = [];
    for (const l of [...featured, ...latest.items]) {
      if (seen.has(l.id)) continue;
      seen.add(l.id);
      items.push(l);
      if (items.length === 6) break;
    }
    return { items, featuredIds: new Set(featured.map((l) => l.id)) };
  } catch (e) {
    // The landing page must never fail because the listings read did.
    console.error("[FAIL] home listing showcase", e);
    return { items: [], featuredIds: new Set() };
  }
}

/**
 * The homepage storefront. Real published listings only: when there are none
 * it says so and invites the first one, it never invents cards.
 */
export async function ListingShowcase({ locale }: Readonly<{ locale: Locale }>) {
  const t = COPY[locale === "en" ? "en" : "tr"];
  const { items, featuredIds } = await loadShowcase();
  const prefix = locale === "en" ? "/en" : "";

  return (
    <section aria-labelledby="vitrin" className="px-6 pb-24 md:pb-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-lg">
            <h2
              id="vitrin"
              className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl"
            >
              {t.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">{t.body}</p>
          </div>
          <Link
            href={"/ilanlar" as Route}
            className="text-brand text-sm font-semibold hover:underline"
          >
            {t.all} &rarr;
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="glass rounded-2xl border border-dashed border-border p-10 text-center">
            <p className="font-display text-xl font-bold text-foreground">{t.emptyTitle}</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {t.emptyBody}
            </p>
            <Link
              href={`${prefix}/register` as Route}
              className="bg-brand text-brand-foreground mt-6 inline-block rounded-xl px-6 py-3 text-sm font-medium shadow-md transition-all hover:opacity-90 active:scale-[0.98]"
            >
              {t.emptyCta}
            </Link>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/ilanlar/${l.id}` as Route}
                  className="glass flex h-full flex-col gap-3 rounded-2xl p-6 transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    {PROJECT_CATEGORY_INFO[l.category as ProjectCategory]?.label ?? l.category}
                    {featuredIds.has(l.id) ? (
                      <span className="bg-brand/10 text-brand rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                        {t.featured}
                      </span>
                    ) : null}
                  </span>
                  <h3 className="font-display text-lg font-bold tracking-tight text-foreground">
                    {l.title}
                  </h3>
                  <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {l.description}
                  </p>
                  <div className="mt-auto flex items-end justify-between pt-2">
                    <div className="text-xs text-muted-foreground">
                      <div className="font-medium text-foreground">
                        {l.freelancerName}
                        {l.freelancerIsPro ? (
                          <span className="bg-foreground text-background ml-1.5 rounded px-1.5 py-0.5 text-[10px] font-semibold">
                            Pro
                          </span>
                        ) : null}
                      </div>
                      <div>
                        {l.completedContracts > 0
                          ? `${l.completedContracts} ${t.done}`
                          : t.fresh}
                        {" · "}
                        {l.deliveryDays} {t.days}
                      </div>
                    </div>
                    <div className="tnum text-base font-bold text-foreground">
                      {formatKurus(l.priceKurus)}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
