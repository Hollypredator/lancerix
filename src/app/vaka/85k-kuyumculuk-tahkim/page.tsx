import type { Metadata } from "next";

import { ArbitrationCaseView } from "@/components/contracts/arbitration-case-view";
import { PRECEDENT_CASES } from "@/lib/data/precedent-cases";
import { SHOWCASE_KUYUMCU_DATA } from "@/lib/data/verification";
import { appUrl } from "@/lib/env.server";
import { ARBITRATION_CASE_COPY } from "@/lib/i18n/dictionaries/arbitration-case";
import { caseStudyJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  id: "caseStudy",
  locale: "tr",
  title: ARBITRATION_CASE_COPY.tr.metaTitle,
  description: ARBITRATION_CASE_COPY.tr.metaDescription,
});

export default function TurkishCaseStudyPage() {
  const caseItem = PRECEDENT_CASES[0]!;
  const jsonLd = caseStudyJsonLd({
    origin: appUrl(),
    path: "/vaka/85k-kuyumculuk-tahkim",
    title: ARBITRATION_CASE_COPY.tr.metaTitle,
    description: ARBITRATION_CASE_COPY.tr.metaDescription,
    locale: "tr",
    questions: [
      {
        q: "Bu vaka sistem üzerinde mi gerçekleşti, yoksa Lancerix'ten önce mi yaşandı?",
        a: "Bu vaka Lancerix kurulmadan önce harici ve geleneksel yöntemlerle çalışılırken yaşanmıştır. Sistemsiz çalışmanın yazılımcıyı ne kadar savunmasız bıraktığı bu olayla tecrübe edilmiş ve Lancerix tam olarak bu yangının içinden doğmuştur.",
      },
      {
        q: "Müşteri 'tasarımı beğenmedim' diyerek sözleşmeyi tek taraflı feshedebilir mi?",
        a: "Hayır. TBK m. 477 ve Yargıtay yerleşik içtihatlarına göre, sözleşmede kararlaştırılan objektif kriterler karşılandığı ve süresinde kusur bildirilmediği takdirde soyut estetik beğeniler fesih ve ödeme kesintisi sebebi olamaz.",
      },
      {
        q: "Lancerix'in SHA-256 damgalı telemetri raporu Türk mahkemelerinde delil sayılır mı?",
        a: "Evet. 6100 sayılı HMK m. 193 (Delil Sözleşmesi) uyarınca tarafların sözleşmede kararlaştırdığı telemetri kütükleri ve SHA-256 mühürlü delil raporları münhasır bağlayıcı delil niteliğindedir.",
      },
    ],
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ArbitrationCaseView locale="tr" record={SHOWCASE_KUYUMCU_DATA} caseItem={caseItem} />
    </>
  );
}
