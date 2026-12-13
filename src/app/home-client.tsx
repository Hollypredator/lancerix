"use client";

import { useRef, type ReactNode } from "react";
import type { Route } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import dynamic from "next/dynamic";

import { CategoryShowcase } from "@/components/home/category-showcase";
import { CompareTable } from "@/components/home/compare-table";
import { ForFreelancers } from "@/components/home/for-freelancers";
import { HomeFaq } from "@/components/home/home-faq";
import { HeroSearch } from "@/components/home/hero-search";
import { HowItWorks } from "@/components/home/how-it-works";
import { ProblemSection } from "@/components/home/problem-section";
import { ProofStrip } from "@/components/home/proof-strip";
import { ReferenceGallery } from "@/components/home/reference-gallery";
import { SectionTitle } from "@/components/home/section-kit";
import { SolutionBento } from "@/components/home/solution-bento";
import type { HomeDirectory } from "@/lib/data/freelancers";
import { HOME_SECTIONS } from "@/lib/i18n/dictionaries/home-sections";
import { gsap } from "@/lib/gsap";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { HOME_COPY } from "@/lib/i18n/dictionaries/home";
import type { SupportedCurrency } from "@/lib/validations/currency";

// Prices mirror the live Polar prices (checked 2026-12-13): Pro TRY 14900 /
// USD 700 / EUR 700, boost TRY 9900 / USD 500 / EUR 500 (minor units).
// Change the page and Polar together.
const PLANS = {
  tr: {
    title: "Planlar",
    body: "Hesap açmak ve profil yayınlamak ücretsiz. Daha çok referans ve daha çok görünürlük için iki paket.",
    popular: "En çok tercih edilen",
    note: "Fiyatlar Türk lirasıdır. Yurt dışından ödemede ödeme ekranı bölgenize göre yerel fiyatı gösterir. Profilin iş getireceği garanti edilmez.",
    tiers: [
      {
        name: "Ücretsiz",
        hint: "Kayıt ol, profilini aç, hemen başla.",
        price: "₺0",
        period: "",
        features: ["Hesap açmak ücretsiz", "3 referans projesi", "Teklif talepleri ve sözleşme", "Freelancer listesinde yer alma"],
        cta: "Ücretsiz hesap aç",
        href: "/register",
        featured: false,
      },
      {
        name: "Starter",
        hint: "Profilini tek seferlik öne çıkar.",
        price: "₺99",
        period: "/ tek seferlik",
        features: ["7 gün vitrin şeridi", "Aynı anda en çok 12 öne çıkan profil", "Ücretsiz planın tüm özellikleri"],
        cta: "Starter'ı seç",
        href: "/register",
        featured: false,
      },
      {
        name: "Pro",
        hint: "Daha çok referans, her zaman görünür.",
        price: "₺149",
        period: "/ ay",
        features: ["20 referans projesi", "Pro rozeti", "Listede Pro profiller önce gösterilir", "İstediğin zaman iptal"],
        cta: "Pro'ya geç",
        href: "/register",
        featured: true,
      },
    ],
  },
  en: {
    title: "Plans",
    body: "Opening an account and publishing a profile is free. Two paid plans for more references and more visibility.",
    popular: "Most popular",
    note: "Prices are in USD. Checkout shows the local price for your region. A profile is not guaranteed to bring jobs.",
    tiers: [
      {
        name: "Free",
        hint: "Sign up, open your profile, start now.",
        price: "$0",
        period: "",
        features: ["Free to sign up", "3 reference projects", "Quote requests and contracts", "Listed in the freelancer directory"],
        cta: "Open a free account",
        href: "/register",
        featured: false,
      },
      {
        name: "Starter",
        hint: "Feature your profile, one time.",
        price: "$5",
        period: "/ one-time",
        features: ["7 days in the featured strip", "At most 12 featured profiles at a time", "Everything in Free"],
        cta: "Choose Starter",
        href: "/register",
        featured: false,
      },
      {
        name: "Pro",
        hint: "More references, always visible.",
        price: "$7",
        period: "/ month",
        features: ["20 reference projects", "Pro badge", "Pro profiles are shown first", "Cancel any time"],
        cta: "Go Pro",
        href: "/register",
        featured: true,
      },
    ],
  },
} as const;

// Dynamically import WorldMap to avoid SSR issues with canvas/svg if any
const WorldMap = dynamic(() => import("@/components/ui/world-map"), {
  ssr: false,
});

/** Also used by /report/ornek, so the homepage teaser and the full example
 * page show the same cryptographic summary rather than two invented ones. */
export const HASH =
  "9f2c41ab7e0d5386c1b4a9f70e2d8c35b6a147f9e0c283d5a6b7c8d9e0f1a2b3";

const EMPTY_DIRECTORY: HomeDirectory = {
  freelancerCount: 0,
  countIsExact: true,
  referenceCount: null,
  references: [],
};

function Magnetic({
  children,
  strength = 0.3,
}: Readonly<{ children: ReactNode; strength?: number }>) {
  const ref = useRef<HTMLSpanElement>(null);

  return (
    <span
      ref={ref}
      className="inline-block"
      onMouseMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        gsap.to(el, {
          x: (e.clientX - rect.left - rect.width / 2) * strength,
          y: (e.clientY - rect.top - rect.height / 2) * strength,
          duration: 0.4,
          ease: "power3.out",
        });
      }}
      onMouseLeave={() => {
        const el = ref.current;
        if (!el) return;
        gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
      }}
    >
      {children}
    </span>
  );
}

export function HomeClient({
  locale = DEFAULT_LOCALE,
  directory = EMPTY_DIRECTORY,
}: Readonly<{
  locale?: Locale;
  /** The visitor's currency, resolved server-side from their IP
   * (resolveVisitorCurrency, page.tsx) -- purely automatic, no visible
   * override. Every price on the page reads from this one value. */
  currency?: SupportedCurrency;
  /** Live figures and reference projects, read on the server (getHomeDirectory). */
  directory?: HomeDirectory;
}>) {
  const root = useRef<HTMLElement>(null);
  const t = HOME_COPY[locale];
  const x = HOME_SECTIONS[locale];
  const plans = PLANS[locale === "en" ? "en" : "tr"];

  return (
    <main ref={root} className="w-full max-w-full overflow-x-hidden bg-background text-foreground">
      <SiteHeader locale={locale} />

      {/* --- hero ------------------------------------------------------------ */}
      <section className="relative overflow-hidden px-6 pt-32 pb-16 text-center md:pt-40 md:pb-20">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="from-brand/10 absolute -top-32 left-1/4 size-[36rem] rounded-full bg-gradient-to-br to-transparent blur-3xl" />
          <div className="absolute top-1/3 right-1/4 size-[30rem] rounded-full bg-gradient-to-br from-brand/5 to-transparent blur-3xl" />
        </div>

        <div className="relative mx-auto flex max-w-4xl flex-col items-center z-10">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-border glass px-4 py-1.5 text-xs font-medium text-foreground shadow-sm">
            <span className="bg-brand size-1.5 rounded-full animate-pulse" aria-hidden />
            {t.badge}
          </span>

          <h1
            className="font-display max-w-3xl font-extrabold tracking-tight text-foreground"
            style={{ fontSize: "clamp(2.5rem, 5vw, 4.25rem)", lineHeight: 1.1 }}
          >
            {t.heroTitle}
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {t.heroBody}
          </p>

          {/* The search bar is the hero's call to action (2026-12-09, after
              ugcfe.vercel.app). Signing up stays in the header and the close. */}
          <div className="mt-9 w-full">
            <HeroSearch copy={x.search} />
          </div>
        </div>

        <div className="relative mx-auto mt-14 w-full max-w-5xl">
          <div className="absolute inset-x-0 bottom-0 z-10 h-32 bg-gradient-to-t from-background to-transparent" />
          <WorldMap
            lineColor="oklch(0.55 0.25 260)"
            dots={[
              { start: { lat: 39.9255, lng: 32.8662, label: t.cities.ankara }, end: { lat: 51.5074, lng: -0.1278, label: t.cities.london } },
              { start: { lat: 39.9255, lng: 32.8662, label: t.cities.ankara }, end: { lat: 40.7128, lng: -74.006, label: t.cities.newYork } },
              { start: { lat: 39.9255, lng: 32.8662, label: t.cities.ankara }, end: { lat: 35.6764, lng: 139.65, label: t.cities.tokyo } },
              { start: { lat: 39.9255, lng: 32.8662, label: t.cities.ankara }, end: { lat: -33.8688, lng: 151.2093, label: t.cities.sydney } },
            ]}
          />
        </div>
      </section>

      <ProofStrip
        copy={x.proof}
        freelancerCount={directory.freelancerCount}
        countIsExact={directory.countIsExact}
        referenceCount={directory.referenceCount}
      />

      <ProblemSection copy={x.problem} />

      <SolutionBento copy={x.solution} />

      <CategoryShowcase copy={x.categories} />

      <ReferenceGallery copy={x.gallery} references={directory.references} />

      <CompareTable copy={x.compare} />

      <HowItWorks copy={x} />

      <ForFreelancers copy={x.freelancers} />

      {/* --- plans ------------------------------------------------------------ */}
      <section id="fiyat" aria-labelledby="planlar" className="scroll-mt-24 border-t border-border bg-card px-6 py-24 md:py-28">
        <span id="dene" className="sr-only" aria-hidden />
        <div className="mx-auto max-w-6xl">
          <SectionTitle id="planlar" tag={x.plans.tag} title={x.plans.title} accent={x.plans.titleAccent} body={x.plans.body} />

          <div className="mt-14 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3">
            {plans.tiers.map((tier) => (
              <article
                key={tier.name}
                className={`relative flex flex-col rounded-[1.75rem] border p-7 md:p-8 ${
                  tier.featured
                    ? "border-foreground bg-foreground text-background shadow-2xl shadow-foreground/20"
                    : "border-border bg-card"
                }`}
              >
                {tier.featured ? (
                  <span className="bg-brand text-brand-foreground absolute top-7 right-7 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold">
                    <Sparkles className="size-3" aria-hidden />
                    {plans.popular}
                  </span>
                ) : null}
                <h3 className="font-display text-xl font-bold">{tier.name}</h3>
                <p className={`mt-1 text-sm ${tier.featured ? "text-background/60" : "text-muted-foreground"}`}>{tier.hint}</p>
                <p className="font-display mt-7 text-5xl font-extrabold tracking-tight">
                  {tier.price}
                  <span className={`ml-1.5 font-sans text-sm font-medium tracking-normal ${tier.featured ? "text-background/60" : "text-muted-foreground"}`}>
                    {tier.period}
                  </span>
                </p>
                <ul className={`mt-7 mb-8 flex flex-col gap-3 text-sm ${tier.featured ? "text-background/85" : "text-foreground/80"}`}>
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <CheckCircle2 className="text-brand mt-0.5 size-4 shrink-0" aria-hidden />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={tier.href as Route}
                  className={`mt-auto inline-flex h-12 items-center justify-center rounded-full text-sm font-semibold transition-transform hover:-translate-y-0.5 active:scale-[0.98] ${
                    tier.featured ? "bg-brand text-brand-foreground" : "border border-border bg-background text-foreground hover:bg-muted"
                  }`}
                >
                  {tier.cta}
                </Link>
              </article>
            ))}
          </div>
          <p className="mx-auto mt-6 max-w-xl text-center text-xs text-muted-foreground">{plans.note}</p>
        </div>
      </section>

      <HomeFaq copy={x.faq} />

      {/* --- close: one door for each side ------------------------------------ */}
      <section className="px-6 py-24 md:py-28">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.25rem] border border-border bg-card px-6 py-20 text-center md:py-24">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(40rem_20rem_at_50%_0%,oklch(0.55_0.25_260/0.22),transparent_70%)]" />
          <div className="relative">
            <h2
              className="font-display mx-auto max-w-[18ch] font-bold tracking-tight text-balance text-foreground"
              style={{ fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.08 }}
            >
              {x.final.title} <span className="text-brand">{x.final.titleAccent}</span>
            </h2>
            <p className="mx-auto mt-4 max-w-[52ch] text-base leading-relaxed text-muted-foreground md:text-lg">{x.final.body}</p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Magnetic>
                <Link
                  href={"/freelancerlar" as Route}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-7 text-base font-semibold text-background shadow-md transition-transform active:scale-[0.98]"
                >
                  {x.final.find}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Magnetic>
              <Magnetic>
                <Link
                  href="/register"
                  className="inline-flex h-12 items-center rounded-full border border-border bg-background px-7 text-base font-semibold text-foreground transition-colors hover:bg-muted active:scale-[0.98]"
                >
                  {x.final.join}
                </Link>
              </Magnetic>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter locale={locale} />
    </main>
  );
}
