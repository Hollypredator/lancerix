import type { Locale } from "@/lib/i18n/config";
import { TERMS_SECTIONS, type TermsSection } from "@/lib/contracts/terms";

/**
 * The terms page in both languages.
 *
 * The Turkish text is not duplicated here -- it is imported from
 * src/lib/contracts/terms.ts, which is also what gets hashed into every
 * signature. A second copy would be a second thing to bump when the terms
 * change, and the one that drifted would be the one on screen.
 *
 * The English is a reading aid, not a second binding text: signatures record
 * TERMS_VERSION against the Turkish wording, so the page says so out loud.
 * Translating it without that notice would imply an English contract exists.
 */
export type TermsCopy = {
  metaTitle: string;
  metaDescription: string;
  versionLabel: string;
  title: string;
  intro: string;
  sections: readonly TermsSection[];
  footnote: (version: string) => string;
  /** Shown only in locales whose text is not the signed one. */
  authoritativeNotice: string | null;
};

const EN_SECTIONS: readonly TermsSection[] = [
  {
    heading: "What Lancerix does",
    body: [
      "Lancerix is a marketplace where freelancers publish a profile and reference projects, and clients pick one and ask for a quote. If the two agree, Lancerix keeps the contract text and both signatures on record.",
      "The platform is not a party to the work itself. The freelancer does the work; the client commissions it.",
    ],
  },
  {
    heading: "What Lancerix does not do",
    body: [
      "It does not hold, collect or transfer the money for the work, and takes no commission on it. Payment happens directly between the parties, outside this platform; invoices, receipts and tax obligations rest with the parties.",
      "It does not guarantee a freelancer's skill, the delivered work or the client's payment, does not inspect the work and does not arbitrate disputes.",
      "Lancerix's own paid services (Pro membership and profile boost) are separate and shown with their price at the time of purchase.",
    ],
  },
  {
    heading: "Limitation of liability",
    body: [
      "Profile information and reference projects are the freelancers' own statements. Who to work with, and on what terms, is the parties' decision.",
      "Lancerix is not liable for damages arising from the work between the parties, for indirect damages, lost profit or lost business.",
    ],
  },
  {
    heading: "The record",
    body: [
      "The contract text, the signatures, their timestamps and a digest of the text are kept on record. Both parties can open the text they signed later and download it as a PDF.",
    ],
  },
  {
    heading: "Accounts and use",
    body: [
      "Users are responsible for keeping their account credentials confidential and for the actions taken through their account.",
      "The platform may suspend accounts that breach these terms. Suspension does not delete records already created.",
    ],
  },
];

export const TERMS_COPY: Record<Locale, TermsCopy> = {
  tr: {
    metaTitle: "Hizmet Koşulları — Lancerix",
    metaDescription:
      "Lancerix pazar yerinin kullanım şartları: ne yaptığı, ne yapmadığı ve neyin taraflara ait olduğu.",
    versionLabel: "SÜRÜM",
    title: "Hizmet Koşulları",
    intro:
      "Sözleşme imzalarken kabul ettiğin şartlar. Kısa tutuldu, çünkü okunmayan bir metne onay almak onay değildir.",
    sections: TERMS_SECTIONS,
    footnote: (version) =>
      `Bu sürüm ${version} tarihlidir. İmzaladığın her sözleşme, o an yürürlükte olan sürümü kaydeder — şartlar sonradan değişse bile senin kabul ettiğin sürüm kayıtta durur.`,
    authoritativeNotice: null,
  },
  en: {
    metaTitle: "Terms of Service — Lancerix",
    metaDescription:
      "The terms of the Lancerix marketplace: what it does, what it does not do and what stays with the parties.",
    versionLabel: "VERSION",
    title: "Terms of Service",
    intro:
      "The terms you accept when you sign a contract. Kept short, because consent to a text nobody reads is not consent.",
    sections: EN_SECTIONS,
    footnote: (version) =>
      `This version is dated ${version}. Every contract you sign records the version in force at that moment — if the terms change later, the version you accepted stays on the record.`,
    authoritativeNotice:
      "This English text is provided for convenience. Signatures are recorded against the Turkish version, which is the binding text.",
  },
};
