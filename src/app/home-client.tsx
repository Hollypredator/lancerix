"use client";

import { useRef, type ReactNode } from "react";
import type { Route } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileSignature,
  Send,
  Store,
  Sparkles,
} from "lucide-react";

import { HorizontalAccordion } from "@/components/home/horizontal-accordion";
import dynamic from "next/dynamic";

import { CategoryMarquee } from "@/components/home/category-marquee";
import { gsap } from "@/lib/gsap";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { HOME_COPY } from "@/lib/i18n/dictionaries/home";
import type { SupportedCurrency } from "@/lib/validations/currency";

const PLANS = {
  tr: {
    title: "Planlar",
    body: "Hesap açmak ve profil yayınlamak ücretsiz. Daha çok referans ve daha çok görünürlük için iki paket.",
    popular: "En çok tercih edilen",
    note: "Fiyatlar USD cinsindendir. Ödeme ekranında bölgenize göre yerel fiyat gösterilir. Profilin iş getireceği garanti edilmez.",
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
        price: "$3",
        period: "/ tek seferlik",
        features: ["7 gün vitrin şeridi", "Aynı anda en çok 12 öne çıkan profil", "Ücretsiz planın tüm özellikleri"],
        cta: "Starter'ı seç",
        href: "/register",
        featured: false,
      },
      {
        name: "Pro",
        hint: "Daha çok referans, her zaman görünür.",
        price: "$9",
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
        price: "$3",
        period: "/ one-time",
        features: ["7 days in the featured strip", "At most 12 featured profiles at a time", "Everything in Free"],
        cta: "Choose Starter",
        href: "/register",
        featured: false,
      },
      {
        name: "Pro",
        hint: "More references, always visible.",
        price: "$9",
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

/**
 * One icon per step, in step order. The words live in HOME_COPY, which types
 * its steps as a three-tuple, so the two lists cannot fall out of step.
 */
const STEP_ICONS = [Store, Send, FileSignature] as const;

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

function GlassCard({
  className = "",
  children,
  ...rest
}: Readonly<{ className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>>) {
  return (
    <div
      className={`glass rounded-2xl p-6 ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function HomeClient({
  locale = DEFAULT_LOCALE,
  showcase = null,
}: Readonly<{
  locale?: Locale;
  /** The visitor's currency, resolved server-side from their IP
   * (resolveVisitorCurrency, page.tsx) -- purely automatic, no visible
   * override. Every price on the page reads from this one value. */
  currency?: SupportedCurrency;
  /** Server-rendered storefront slot shown right under the hero. */
  showcase?: ReactNode;
}>) {
  const root = useRef<HTMLElement>(null);
  const t = HOME_COPY[locale];
  const plans = PLANS[locale === "en" ? "en" : "tr"];
  const steps = [
    { ...t.steps[0], icon: STEP_ICONS[0] },
    { ...t.steps[1], icon: STEP_ICONS[1] },
    { ...t.steps[2], icon: STEP_ICONS[2] },
  ];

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

          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Magnetic>
              <Link
                href="/register"
                className="mac-spring bg-brand text-brand-foreground inline-block rounded-xl px-7 py-3.5 text-base font-medium shadow-md transition-all hover:opacity-90 hover:-translate-y-0.5 active:scale-[0.98]"
              >
                {t.ctaPrimary}
              </Link>
            </Magnetic>
            <Magnetic>
              <a
                href="#nasil"
                className="mac-spring inline-block rounded-xl border border-border bg-background px-7 py-3.5 text-base font-medium text-foreground shadow-sm transition-all hover:bg-muted active:scale-[0.98]"
              >
                {t.ctaSecondary}
              </a>
            </Magnetic>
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

      <CategoryMarquee />

      {showcase}

      {/* --- what this is, in one direct paragraph --------------------------- */}
      <section className="mx-auto max-w-3xl px-6 py-24 text-center md:py-32">
        <p className="text-2xl leading-relaxed font-medium tracking-tight text-foreground md:text-[1.75rem]">
          {t.positioning}
        </p>
      </section>

      {/* --- how it works, three steps ------------------------------------- */}
      <section id="nasil" className="px-6 pb-24 md:pb-32 bg-muted/20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 max-w-lg">
            <p className="text-brand mono mb-2 text-xs tracking-[0.14em]">{t.stepsEyebrow}</p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              {t.stepsTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground md:hidden">
              {t.stepsBodyMobile}
            </p>
            <p className="mt-3 hidden text-base leading-relaxed text-muted-foreground md:block">
              {t.stepsBody}
            </p>
          </div>
          <HorizontalAccordion slices={steps} theme="light" />
        </div>
      </section>

      {/* --- pricing: Security Seal & Audit ---------------------------------
           Also carries id="fiyat": the contract-bound tiers moved to their
           own page (2026-09-08). Both the 3-tier one-time Site Kontrolü
           packages (BASIC/PRO/FULL) and the İzleme/Agency monitoring
           subscription that used to live here were dropped from the
           homepage (2026-09-13) -- neither ever had a real customer (every
           "paid" order on file was an admin free-trial test scan). Replaced
           by the single package (internal id DISPUTE_SHIELD, user-facing
           label "Güvenlik Mührü & Denetim" after the 2026-09-27 security
           pivot folded this into the security brand), live and purchasable,
           plus its $29/mo retainer shown as a non-interactive "coming soon"
           card (real usage metering deferred until the one-time package has
           demand evidence -- see coban-main-design-20260913-180412.md). The
           scan engine and its Polar products are otherwise untouched.
           ------------------------------------------------------------------ */}
      <section id="fiyat" className="px-6 pb-24 md:pb-32">
        <span id="dene" className="sr-only" aria-hidden />
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            {plans.title}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
            {plans.body}
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-6xl grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
          {plans.tiers.map((tier) => (
            <GlassCard
              key={tier.name}
              className={`relative flex flex-col justify-between p-7 ${
                tier.featured
                  ? "border-brand/40 bg-brand/5 shadow-xl ring-1 ring-brand/30 md:-translate-y-2"
                  : "border-border/80"
              }`}
            >
              {tier.featured ? (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="bg-brand text-brand-foreground flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-bold shadow-sm">
                    <Sparkles className="size-3" />
                    {plans.popular}
                  </span>
                </div>
              ) : null}
              <div>
                <h3 className="font-display text-xl font-bold text-foreground">{tier.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{tier.hint}</p>
                <div className="mt-6 mb-6 border-b border-border/50 pb-6">
                  <span className="font-display text-4xl font-extrabold text-foreground">
                    {tier.price}
                  </span>
                  <span className="ml-1.5 text-xs font-medium text-muted-foreground">
                    {tier.period}
                  </span>
                </div>
                <ul className="flex flex-col gap-3 text-xs text-muted-foreground">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className={`mt-0.5 size-4 shrink-0 ${tier.featured ? "text-brand" : "text-emerald-500"}`}
                        aria-hidden
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-8 border-t border-border/50 pt-6 text-center">
                <Magnetic>
                  <Link
                    href={tier.href as Route}
                    className={`mac-spring inline-block w-full rounded-xl py-3 text-center text-sm font-semibold transition-all active:scale-[0.98] ${
                      tier.featured
                        ? "bg-brand text-brand-foreground shadow-md hover:opacity-90"
                        : "border border-border bg-background text-foreground shadow-sm hover:bg-muted"
                    }`}
                  >
                    {tier.cta}
                  </Link>
                </Magnetic>
              </div>
            </GlassCard>
          ))}
        </div>
        <p className="mx-auto mt-6 max-w-xl text-center text-xs text-muted-foreground">
          {plans.note}
        </p>
      </section>

      {/* --- close ------------------------------------------------------------ */}
      <section className="relative overflow-hidden px-6 py-24 text-center md:py-32">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="from-brand/15 absolute top-0 left-1/2 size-[40rem] -translate-x-1/2 rounded-full bg-gradient-to-br to-transparent blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-2xl">
          <h2
            className="font-display font-extrabold tracking-tight text-foreground"
            style={{ fontSize: "clamp(1.9rem, 4vw, 3rem)", lineHeight: 1.15 }}
          >
            {t.closingTitle}
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Magnetic>
              <Link
                href="/register"
                className="mac-spring bg-brand text-brand-foreground inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-base font-medium shadow-md transition-all hover:opacity-90 active:scale-[0.98]"
              >
                {t.closingPrimary}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Magnetic>
            <Magnetic>
              <Link
                href="/login"
                className="mac-spring inline-block rounded-xl border border-border bg-background px-7 py-3.5 text-base font-medium text-foreground shadow-sm transition-all hover:bg-muted active:scale-[0.98]"
              >
                {t.closingSecondary}
              </Link>
            </Magnetic>
          </div>
        </div>
      </section>

      <SiteFooter locale={locale} />
    </main>
  );
}
