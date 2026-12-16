/**
 * Lancerix's own terms, accepted by each party at signing time.
 *
 * This is a different agreement from the contract itself: the contract is
 * between the freelancer and the client, these terms are between each party
 * and the platform. Both get recorded at the same moment because that is the
 * moment the user is actually agreeing to anything.
 *
 * TERMS_VERSION is stored on the signature row. Bump it whenever the text
 * below changes materially, so an old signature keeps pointing at the terms
 * that were actually on screen rather than silently inheriting new ones.
 *
 * LEGAL: this text has not been reviewed by a lawyer. Have it reviewed
 * before anyone outside the team signs against it -- same standing caveat as
 * the contract body in document.ts.
 */
export const TERMS_VERSION = "2026-12-16";

export type TermsSection = { heading: string; body: string[] };

export const TERMS_SECTIONS: TermsSection[] = [
  {
    heading: "Lancerix ne yapar",
    body: [
      "Lancerix, freelancer'ların profillerini ve referans projelerini yayınladığı, müşterilerin birini seçip teklif istediği bir pazar yeridir. Taraflar anlaşırsa sözleşme metnini ve imzalarını kayda alır.",
      "Platform, taraflar arasındaki işin tarafı değildir. İşi yapan freelancer, işi veren müşteridir.",
    ],
  },
  {
    heading: "Lancerix ne yapmaz",
    body: [
      "Taraflar arasındaki işin parasını tutmaz, tahsil etmez, aktarmaz ve bundan komisyon almaz. Ödeme taraflar arasında doğrudan, bu platformun dışında yapılır; fatura, makbuz ve vergi yükümlülükleri taraflara aittir.",
      "Freelancer'ın becerisini, teslim edeceği işi ya da müşterinin ödemesini garanti etmez; işi denetlemez ve uyuşmazlıkta hakemlik yapmaz.",
      "Lancerix'in kendi ücretli hizmetleri (Pro üyelik ve profili öne çıkarma) ayrıdır ve satın alınırken fiyatıyla birlikte gösterilir.",
    ],
  },
  {
    heading: "Sorumluluk sınırı",
    body: [
      "Profillerdeki bilgiler ve referans projeleri freelancer'ların kendi beyanıdır. Kiminle çalışacağına ve hangi şartlarla çalışacağına taraflar kendisi karar verir.",
      "Lancerix; taraflar arasındaki işten doğan zararlardan, dolaylı zararlardan, kâr veya iş kaybından sorumlu değildir.",
    ],
  },
  {
    heading: "Kayıt",
    body: [
      "Sözleşme metni, imzalar, imza zamanları ve metnin özeti kayıtta tutulur. İki taraf da imzaladıkları metne sonradan erişebilir ve PDF olarak indirebilir.",
    ],
  },
  {
    heading: "Hesap ve kullanım",
    body: [
      "Hesap bilgilerinin gizliliğinden ve hesabı üzerinden yapılan işlemlerden kullanıcı sorumludur.",
      "Platform, bu şartları ihlal eden hesapları askıya alabilir. Askıya alma, o ana kadar oluşmuş kayıtları silmez.",
    ],
  },
];

/** The same text as one plain string, for embedding or hashing. */
export function renderTermsText(): string {
  return TERMS_SECTIONS.map(
    (s) => `${s.heading.toUpperCase()}\n${s.body.map((p) => `  ${p}`).join("\n\n")}`,
  ).join("\n\n");
}
