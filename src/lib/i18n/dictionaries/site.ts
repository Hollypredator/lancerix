import type { Locale } from "@/lib/i18n/config";

/**
 * Header and footer copy -- the chrome that wraps every public page.
 *
 * The English is written, not transliterated: "Sessizlik kabul sayılır"
 * becomes "Silence counts as acceptance" because that is the actual contract
 * clause it names, and "Yol Haritası (Neredeyiz?)" becomes "Roadmap" because
 * the parenthetical only reads naturally in Turkish.
 */
export type SiteCopy = {
  nav: {
    howItWorks: string;
    pricing: string;
    login: string;
    register: string;
  };
  footer: {
    tagline: string;
    product: string;
    legal: string;
    contact: string;
    howItWorks: string;
    about: string;
    login: string;
    terms: string;
    rights: string;
    /** Split around the brand-coloured heart glyph the footer renders itself. */
    madeIn: { before: string; after: string };
  };
  languageLabel: string;
  otherLanguage: string;
};

export const SITE_COPY: Record<Locale, SiteCopy> = {
  tr: {
    nav: {
      howItWorks: "Nasıl çalışır",
      pricing: "Fiyatlandırma",
      login: "Giriş yap",
      register: "Hesap oluştur",
    },
    footer: {
      tagline:
        "Freelancer'ı yaptığı işten seç: profillere ve referans projelerine bak, beğendiğinden teklif iste, sözleşmeyi imzala.",
      product: "Ürün",
      legal: "Yasal",
      contact: "İletişim",
      howItWorks: "Nasıl Çalışır?",
      about: "Kurucu",
      login: "Giriş Yap",
      terms: "Şartlar ve Koşullar",
      rights: "Tüm hakları saklıdır.",
      madeIn: { before: "Türkiye'de ", after: " ile geliştirildi" },
    },
    languageLabel: "Dil",
    otherLanguage: "EN",
  },
  en: {
    nav: {
      howItWorks: "How it works",
      pricing: "Pricing",
      login: "Log in",
      register: "Create account",
    },
    footer: {
      tagline:
        "Pick a freelancer by the work they've done: browse profiles and reference projects, ask for a quote, sign the contract.",
      product: "Product",
      legal: "Legal",
      contact: "Contact",
      howItWorks: "How it works",
      about: "Founder",
      login: "Log in",
      terms: "Terms of service",
      rights: "All rights reserved.",
      madeIn: { before: "Built in Türkiye with ", after: "" },
    },
    languageLabel: "Language",
    otherLanguage: "TR",
  },
};
