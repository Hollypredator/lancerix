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
      "Lancerix'i kim kuruyor, neden kuruyor: kurucu Samed Çoban ve komisyonsuz freelancer pazaryerinin arkasındaki fikir.",
    eyebrow: "Kurucu",
    title: "Lancerix'in arkasında kim var",
    intro:
      "Lancerix, işini gördüğün freelancer'ı seçip doğrudan ondan teklif aldığın bir pazaryeri. Arkasında bir şirket kalabalığı yok, bir kişi var.",
    founderName: "Samed Çoban",
    founderRole: "Kurucu",
    founderBio: [
      "Merhaba, ben Samed. Yazılımcıyım, Lancerix'i tek başıma geliştiriyor ve işletiyorum.",
      "Fikir basit: freelancer profilini ve yaptığı işleri koyar, müşteri bakar, beğendiği kişiden teklif ister. Fiyatı ve kapsamı ikisi konuşur, anlaşırlarsa sözleşmeyi burada imzalarlar. Ödeme aralarında yapılır, Lancerix işten komisyon almaz. Gelirimiz isteğe bağlı Pro üyelikten ve ücretli öne çıkarmadan gelir.",
      "Henüz yolun başındayız ve freelancer sayısı az. Olmayan bir rakamı, müşteriyi ya da tamamlanmış işi varmış gibi göstermiyorum. Bir şey eksikse ya da hoşuna gitmediyse bana yaz, mesajları ben okuyorum.",
    ],
    contactLabel: "Doğrudan yazmak için:",
  },
  en: {
    metaTitle: "Founder | Lancerix",
    metaDescription:
      "Who's building Lancerix and why: founder Samed Çoban and the idea behind a commission-free freelancer marketplace.",
    eyebrow: "Founder",
    title: "Who's behind Lancerix",
    intro:
      "Lancerix is a marketplace where you pick a freelancer by their work and ask them for a quote directly. There is no big company behind it, just one person.",
    founderName: "Samed Çoban",
    founderRole: "Founder",
    founderBio: [
      "Hi, I'm Samed. I'm a software developer, and I build and run Lancerix on my own.",
      "The idea is simple: a freelancer puts up a profile and their work, a client looks through it and asks the one they like for a quote. They agree on price and scope between them and sign the contract here. Payment happens directly between the two, and Lancerix takes no commission. We make money from an optional Pro membership and paid featured placement.",
      "It's early and there are still few freelancers. I don't show numbers, customers or completed projects that don't exist. If something is missing or bothers you, write to me. I read the messages myself.",
    ],
    contactLabel: "Reach out directly:",
  },
};
