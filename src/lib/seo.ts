import type { Metadata } from "next";

import { PUBLIC_ROUTES, type Locale, type PublicRouteId } from "@/lib/i18n/config";

const SITE_NAME = "Lancerix";

/**
 * Next's file-convention opengraph-image.tsx only auto-attaches to a
 * segment's `openGraph.images` when that segment does NOT export its own
 * `openGraph` object -- confirmed live: only "/" (the one page with no
 * competing metadata at the time this was written) got the auto-attached
 * image, every nested route lost it the moment it set its own openGraph via
 * pageMetadata(). Since every real page here sets one, the image has to be
 * named explicitly, per locale, or it silently disappears everywhere but
 * the homepage.
 */
const OG_IMAGE_PATH: Record<Locale, string> = {
  tr: "/opengraph-image",
  en: "/en/opengraph-image",
};
const OG_IMAGE_DIMENSIONS = { width: 1200, height: 630 };

/**
 * Open Graph + Twitter Card tags, shared by every page that already has its
 * own title/description: the static public pages via pageMetadata() below,
 * and the dynamic per-user pages (a shared QA report, a public profile) that
 * build their title from real data and call this directly instead.
 *
 * `path`, when given, is relative and resolves against the root layout's
 * metadataBase (see src/app/layout.tsx) -- never hardcode the origin here.
 */
export function socialMetadata({
  title,
  description,
  path,
  locale = "tr",
}: {
  title: string;
  description: string;
  path?: string;
  locale?: Locale;
}): Pick<Metadata, "openGraph" | "twitter"> {
  const image = { url: OG_IMAGE_PATH[locale], ...OG_IMAGE_DIMENSIONS, alt: SITE_NAME };

  return {
    openGraph: {
      title,
      description,
      ...(path ? { url: path } : {}),
      siteName: SITE_NAME,
      locale: locale === "tr" ? "tr_TR" : "en_US",
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
    },
  };
}

/**
 * Full <head> metadata for one of the static pages registered in
 * PUBLIC_ROUTES -- the one call every marketing page.tsx makes instead of
 * hand-rolling title/description/alternates. Adds two things none of them
 * had before: a self-referencing canonical (still just the hreflang pair
 * for the other locale, not a duplicate-content signal against it), and the
 * Open Graph / Twitter tags from socialMetadata() above.
 */
/**
 * Organization + WebSite JSON-LD for the homepage (both locales) -- the one
 * page that should define "Lancerix" as an entity for an answer engine or
 * Google's knowledge graph to cite, matching this project's own stated GEO
 * stance in robots.ts (no AI-crawler blocklist) and llms.txt.
 *
 * Deliberately has no `sameAs`: the footer's social icons are still
 * placeholder `href="#"` links (no real Twitter/GitHub/LinkedIn account
 * exists yet), and a fabricated sameAs URL would be exactly the kind of
 * invented-traction claim this project has repeatedly caught and removed
 * elsewhere (the roadmap page's fake usage numbers, the old "hakem"
 * positioning). Add it the day those icons point somewhere real.
 *
 * `origin` is passed in rather than read here via appUrl() so this file
 * stays free of the "server-only" import chain that appUrl() pulls in --
 * see the note in pageMetadata() above; only Server Component call sites
 * (the two home page.tsx files) can read appUrl() themselves.
 */
export function organizationJsonLd(origin: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: SITE_NAME,
        url: origin,
        logo: `${origin}/icon`,
        description,
        // Named on /hakkinda (/en/about) too -- this is not a bare claim,
        // there's a page a crawler or reader can check it against. No
        // sameAs: same reasoning as the footer's placeholder social links
        // above, nothing real to point at yet.
        founder: { "@type": "Person", name: "Samed Çoban" },
      },
      {
        "@type": "WebSite",
        name: SITE_NAME,
        url: origin,
      },
    ],
  };
}

/**
 * Marketplace-only (2026-12-09): these pages keep their URLs but are kept out
 * of search results. `follow` stays on so link equity still flows to the rest.
 */
const NOINDEX_ROUTES: ReadonlySet<PublicRouteId> = new Set<PublicRouteId>([
  "roadmap",
  "guideDeliveryAcceptance",
  "guideQaVerification",
  "trustArchitecture",
  "guideNoCompanyProtection",
  "guideClientNonPayment",
  "casesHub",
  "caseStudy",
  "caseStudyFintech",
  "caseStudyLogistics",
  "caseStudyEcommerce",
  "deliverySeal",
]);

export function pageMetadata({
  id,
  locale,
  title,
  description,
}: {
  id: PublicRouteId;
  locale: Locale;
  title: string;
  description: string;
}): Metadata {
  const path = PUBLIC_ROUTES[id][locale];

  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: { tr: PUBLIC_ROUTES[id].tr, en: PUBLIC_ROUTES[id].en },
    },
    ...(NOINDEX_ROUTES.has(id) ? { robots: { index: false, follow: true } } : {}),
    ...socialMetadata({ title, description, path, locale }),
  };
}

export function caseStudyJsonLd({
  origin,
  path,
  title,
  description,
  datePublished = "2026-10-06T14:30:00Z",
  dateModified = "2026-10-08T12:00:00Z",
  locale = "tr",
  questions = [],
}: {
  origin: string;
  path: string;
  title: string;
  description: string;
  datePublished?: string;
  dateModified?: string;
  locale?: Locale;
  questions?: Array<{ q: string; a: string }>;
}) {
  const isTr = locale === "tr";
  const homeTitle = isTr ? "Ana Sayfa" : "Home";
  const casesTitle = isTr ? "Vakalar & Emsal Kararlar" : "Precedent Case Studies";
  const casesPath = isTr ? "/vaka" : "/en/case-study";

  const graph: Array<Record<string, unknown>> = [
    {
      "@type": "TechArticle",
      headline: title,
      description,
      url: `${origin}${path}`,
      datePublished,
      dateModified,
      inLanguage: isTr ? "tr-TR" : "en-US",
      author: {
        "@type": "Person",
        name: "Samed Çoban",
        jobTitle: isTr ? "Kurucu & Kıdemli Sistem Mimarı" : "Founder & Senior Systems Architect",
        url: `${origin}${isTr ? "/hakkinda" : "/en/about"}`,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: origin,
        logo: {
          "@type": "ImageObject",
          url: `${origin}/icon`,
        },
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: homeTitle,
          item: `${origin}${isTr ? "/" : "/en"}`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: casesTitle,
          item: `${origin}${casesPath}`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: title,
          item: `${origin}${path}`,
        },
      ],
    },
  ];

  if (questions.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: questions.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function casesHubJsonLd({
  origin,
  path,
  title,
  description,
  locale = "tr",
}: {
  origin: string;
  path: string;
  title: string;
  description: string;
  locale?: Locale;
}) {
  const isTr = locale === "tr";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: title,
        description,
        url: `${origin}${path}`,
        inLanguage: isTr ? "tr-TR" : "en-US",
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          url: origin,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: isTr ? "Ana Sayfa" : "Home",
            item: `${origin}${isTr ? "/" : "/en"}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: title,
            item: `${origin}${path}`,
          },
        ],
      },
    ],
  };
}

export function deliverySealJsonLd({
  origin,
  path = "/teslimat",
  locale = "tr",
}: {
  origin: string;
  path?: string;
  locale?: Locale;
}) {
  const isTr = locale === "tr";
  const name = isTr ? "Lancerix Adli Teslimat Mührü ve TBK 477 Muayene Sayacı" : "Lancerix Forensic Delivery Seal & Statutory Acceptance Counter";
  const description = isTr
    ? "Yazılım teslimatınızı SHA-256 kriptografik zaman damgasıyla mühürleyin. TBK m. 477 uyarınca 7 günlük yasal itiraz süresini başlatın, HMK m. 193 uyumlu bilirkişi raporu oluşturun."
    : "Cryptographic SHA-256 delivery seal and statutory 7-day review timer under Code of Obligations Art. 477 with binding forensic expert dossier.";

  const questions = isTr
    ? [
        {
          q: "Müşteri 'tasarımı beğenmedim' diyerek sözleşmeyi feshedebilir veya ödemeyi durdurabilir mi?",
          a: "Hayır. TBK m. 477 ve Yargıtay yerleşik içtihatlarına göre, objektif kabul kriterleri karşılanan ve 7 günlük yasal sürede somut ayıp bildirimi yapılmayan yazılım eserlerinde soyut ve sübjektif beğeniler fesih veya kesinti sebebi yapılamaz.",
        },
        {
          q: "Lancerix Adli Teslimat Mührü Türk mahkemelerinde ve icra takiplerinde delil sayılır mı?",
          a: "Evet. 6100 sayılı HMK m. 193 (Delil Sözleşmesi) ve 5070 sayılı Elektronik İmza Kanunu uyarınca tarafların kabul ettiği telemetri kayıtları, SHA-256 kök karması ve dinamik QR kodlu bilirkişi raporu münhasır delil teşkil eder.",
        },
        {
          q: "TBK m. 477 zımni kabul sayacı nasıl çalışır?",
          a: "Teslimat linki ve kriterler mühürlendiğinde müşteriye resmi bildirim iletilir ve 168 saatlik (7 günlük) yasal inceleme geri sayımı başlar. Bu süre içinde somut teknik kusur bildirilmezse eser kanunen kabul edilmiş sayılır.",
        },
      ]
    : [
        {
          q: "Can a client cancel a contract citing 'we dislike the design'?",
          a: "No. Under Turkish Code of Obligations Art. 477 and established high court precedents, subjective aesthetic dislike cannot justify contract termination or withholding payment once objective criteria are met and the inspection deadline lapses.",
        },
        {
          q: "Does Lancerix's SHA-256 sealed delivery report qualify as valid legal evidence in court?",
          a: "Yes. Under Civil Procedure Code Art. 193 (Evidence Agreement), cryptographic SHA-256 logs, timestamped telemetry, and dynamic QR verification dossiers constitute exclusive binding evidence.",
        },
        {
          q: "How does the statutory 7-day acceptance timer work?",
          a: "Upon sealing, the client receives formal delivery notice initiating the 168-hour (7-day) statutory review window. If no objective defect is raised within this timeframe, the deliverable is legally deemed accepted.",
        },
      ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        offers: {
          "@type": "Offer",
          price: isTr ? "349" : "29",
          priceCurrency: isTr ? "TRY" : "USD",
          url: `${origin}${path}`,
        },
        description,
        url: `${origin}${path}`,
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          url: origin,
          logo: `${origin}/icon`,
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: questions.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: isTr ? "Ana Sayfa" : "Home",
            item: `${origin}${isTr ? "/" : "/en"}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: isTr ? "Teslimat Mührü" : "Delivery Seal",
            item: `${origin}${path}`,
          },
        ],
      },
    ],
  };
}
