import type { Locale } from "@/lib/i18n/config";

/**
 * The founder/about page. Exists for the same reason the trust-architecture
 * page does: a platform that touches a client's payment decision needs a
 * named, accountable person behind it, not just a brand mark. Keep this to
 * facts a reader can verify (name, role, contact) -- no invented credentials
 * or history, matching the "no fabricated traction" rule the roadmap and
 * organizationJsonLd() comments already established.
 */
export type AboutCopy = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  intro: string;
  founderName: string;
  founderRole: string;
  founderBio: readonly string[];
  contactLabel: string;
};

export const ABOUT_COPY: Record<Locale, AboutCopy> = {
  tr: {
    metaTitle: "Kurucu | Lancerix",
    metaDescription:
      "Lancerix'i kim, neden kuruyor: kurucu Samed Çoban ve platformun arkasındaki mühendislik yaklaşımı.",
    eyebrow: "Kurucu",
    title: "Lancerix'in arkasında kim var",
    intro:
      "Bir pazar yerine güvenmeden önce, arkasında kimin olduğunu bilmek makul bir istektir. İşte o kişi.",
    founderName: "Samed Çoban",
    founderRole: "Kurucu",
    founderBio: [
      "Lancerix'i kuran kişi Samed Çoban. Fikir basit: freelancer'ı vaatlerinden değil, yaptığı işten seçebilmek. Teklif için para ödenmiyor, komisyon alınmıyor.",
      "Sitedeki her sayfa aynı ilkeyle yazıldı: abartılmış kullanım rakamı yok, sahte müşteri listesi yok, olmayan bir özelliği varmış gibi göstermek yok.",
    ],
    contactLabel: "Doğrudan yazmak için:",
  },
  en: {
    metaTitle: "Founder | Lancerix",
    metaDescription:
      "Who's building Lancerix and why: founder Samed Çoban and the engineering approach behind the platform.",
    eyebrow: "Founder",
    title: "Who's behind Lancerix",
    intro:
      "Before trusting a marketplace, knowing who stands behind it is a reasonable ask. Here it is.",
    founderName: "Samed Çoban",
    founderRole: "Founder",
    founderBio: [
      "Lancerix is built by Samed Çoban. The idea is simple: pick a freelancer by the work they have done rather than by what they promise. No fee to quote, no commission.",
      "Every page here follows the same rule: no inflated usage numbers, no fabricated customer list, no feature described as live before it is.",
    ],
    contactLabel: "Reach out directly:",
  },
};
