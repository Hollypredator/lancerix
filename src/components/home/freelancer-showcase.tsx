import type { Route } from "next";
import Link from "next/link";

import { FreelancerCard } from "@/components/freelancer-card";
import {
  getDirectory,
  getFeaturedFreelancers,
  type DirectoryFreelancer,
} from "@/lib/data/freelancers";
import type { Locale } from "@/lib/i18n/config";

const COPY = {
  tr: {
    title: "Freelancer'lar",
    body: "Referans projelerine bak, işine uygun olanı seç, doğrudan ona teklif iste.",
    all: "Tüm freelancer'lar",
    emptyTitle: "İlk profili sen aç",
    emptyBody:
      "Vitrin yayındaki gerçek profillerden oluşur. Profilini aç, referans projelerini ekle, burada ilk sen görün.",
    emptyCta: "Ücretsiz profil aç",
    pro: "Pro",
    featured: "Öne çıkan",
    references: "referans projesi",
    done: "tamamlanan iş",
  },
  en: {
    title: "Freelancers",
    body: "Browse reference projects, pick the right one, ask them for a quote directly.",
    all: "All freelancers",
    emptyTitle: "Open the first profile",
    emptyBody:
      "The showcase is made of real published profiles. Open yours, add reference projects, and be the first one here.",
    emptyCta: "Open a free profile",
    pro: "Pro",
    featured: "Featured",
    references: "reference projects",
    done: "completed jobs",
  },
} as const;

/** Featured first (paid boost), then newest; each profile once, six at most. */
async function loadShowcase(): Promise<DirectoryFreelancer[]> {
  try {
    const [featured, latest] = await Promise.all([
      getFeaturedFreelancers(null),
      getDirectory(null, 1),
    ]);
    const seen = new Set<string>();
    const items: DirectoryFreelancer[] = [];
    for (const f of [...featured, ...latest.items]) {
      if (seen.has(f.publicId)) continue;
      seen.add(f.publicId);
      items.push(f);
      if (items.length === 6) break;
    }
    return items;
  } catch (e) {
    // The landing page must never fail because the directory read did.
    console.error("[FAIL] home freelancer showcase", e);
    return [];
  }
}

/**
 * The homepage storefront. Real listed profiles only: when there are none it
 * says so and invites the first one, it never invents cards.
 */
export async function FreelancerShowcase({ locale }: Readonly<{ locale: Locale }>) {
  const t = COPY[locale === "en" ? "en" : "tr"];
  const items = await loadShowcase();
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
            href={"/freelancerlar" as Route}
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
            {items.map((f) => (
              <FreelancerCard
                key={f.publicId}
                f={f}
                proLabel={t.pro}
                featuredLabel={t.featured}
                referencesLabel={t.references}
                doneLabel={t.done}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
