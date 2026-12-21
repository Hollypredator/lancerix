import type { Route } from "next";
import Link from "next/link";

import { FreelancerCard } from "@/components/freelancer-card";
import { SectionTitle } from "@/components/home/section-kit";
import type { DirectoryFreelancer } from "@/lib/data/freelancers";
import type { Locale } from "@/lib/i18n/config";

const COPY = {
  tr: {
    tag: "Ajanslar",
    title: "Tek kişi yetmiyorsa",
    accent: "ekiple çalış.",
    body: "Birden fazla uzmanlık isteyen işler için ajanslar ayrı bir vitrinde. Portföylerine bak, doğrudan teklif iste.",
    empty: "Vitrindeki ilk ajanslardan biri sen ol. Hesap açmak ve portföy yayınlamak ücretsiz.",
    all: "Tüm ajanslar",
    add: "Ajansını ekle",
    card: {},
  },
  en: {
    tag: "Agencies",
    title: "When one person is not enough,",
    accent: "hire a team.",
    body: "Agencies have their own showcase, for work that needs more than one skill. See their portfolio and ask them for a quote.",
    empty: "Be one of the first agencies in the showcase. Opening an account and publishing a portfolio is free.",
    all: "All agencies",
    add: "Add your agency",
    card: { referencesLabel: "projects", doneLabel: "completed", featuredLabel: "Featured", fromLabel: "from" },
  },
} as const;

/** The homepage's agency showcase. With no listed agency yet it is an invitation to join. */
export function AgencyShowcase({
  locale,
  agencies,
}: Readonly<{ locale: Locale; agencies: DirectoryFreelancer[] }>) {
  const t = COPY[locale === "en" ? "en" : "tr"];
  return (
    <section id="ajanslar" aria-labelledby="ajans-vitrini" className="scroll-mt-24 border-t border-border px-6 py-24 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionTitle id="ajans-vitrini" tag={t.tag} title={t.title} accent={t.accent} body={t.body} />
        {agencies.length > 0 ? (
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {agencies.map((f) => (
              <FreelancerCard key={f.publicId} f={f} agency {...t.card} />
            ))}
          </ul>
        ) : (
          <p className="mx-auto mt-10 max-w-md text-center text-sm text-muted-foreground">{t.empty}</p>
        )}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {agencies.length > 0 ? (
            <Link href={"/ajanslar" as Route} className="inline-flex h-12 items-center rounded-full border border-border bg-background px-7 text-sm font-semibold text-foreground hover:bg-muted">
              {t.all}
            </Link>
          ) : null}
          <Link href={"/register?tip=ajans" as Route} className="inline-flex h-12 items-center rounded-full bg-foreground px-7 text-sm font-semibold text-background transition-transform hover:-translate-y-0.5 active:scale-[0.98]">
            {t.add}
          </Link>
        </div>
      </div>
    </section>
  );
}
