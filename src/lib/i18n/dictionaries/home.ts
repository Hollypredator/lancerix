import type { Locale } from "@/lib/i18n/config";

/** Homepage hero and <head> copy. The sections below it live in home-sections.ts. */
export type HomeCopy = {
  metaTitle: string;
  metaDescription: string;
  badge: string;
  heroTitle: string;
  heroBody: string;
  cities: { ankara: string; london: string; newYork: string; tokyo: string; sydney: string };
};

export const HOME_COPY: Record<Locale, HomeCopy> = {
  tr: {
    metaTitle: "Lancerix - Freelancer pazar yeri",
    metaDescription: "Freelancer'lar profilini ve referans projelerini yayınlar, müşteri işine uygun olanı seçip teklif ister, sözleşme birlikte hazırlanır. Hesap açmak ücretsiz.",
    badge: "Freelancer ve ajans pazar yeri",
    heroTitle: "Freelancer'ı yaptığı işten seç.",
    heroBody: "Freelancer'lar ve ajanslar profil açıp referans projelerini ekler. Müşteri işine uygun olanı seçer, doğrudan teklif ister, sözleşme birlikte hazırlanır.",
    cities: {
      ankara: "Ankara",
      london: "Londra",
      newYork: "New York",
      tokyo: "Tokyo",
      sydney: "Sidney",
    },
  },
  en: {
    metaTitle: "Lancerix - Freelancer marketplace",
    metaDescription: "Freelancers publish a profile with reference projects, clients pick the right one and ask for a quote, and the contract is prepared together. Free to sign up.",
    badge: "Freelancer and agency marketplace",
    heroTitle: "Pick a freelancer by the work they've done.",
    heroBody: "Freelancers and agencies open a profile and add reference projects. Clients pick the right one, ask them directly for a quote, and the contract is prepared together.",
    cities: {
      ankara: "Ankara",
      london: "London",
      newYork: "New York",
      tokyo: "Tokyo",
      sydney: "Sydney",
    },
  },
};
