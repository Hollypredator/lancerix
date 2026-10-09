import type { Metadata } from "next";

import { DeliverySealClient } from "./delivery-seal-client";
import { appUrl } from "@/lib/env.server";
import { pageMetadata, deliverySealJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  id: "deliverySeal",
  locale: "tr",
  title: "Adli Teslimat Mührü & TBK 477 Muayene Sayacı | Lancerix",
  description:
    "Yazılım teslimatınızı SHA-256 kriptografik zaman damgasıyla mühürleyin. TBK m. 477 uyarınca 7 günlük yasal itiraz süresini başlatın, HMK m. 193 uyumlu bilirkişi raporu oluşturun.",
});

export default function TeslimatPage() {
  const jsonLd = deliverySealJsonLd({
    origin: appUrl(),
    path: "/teslimat",
    locale: "tr",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <DeliverySealClient locale="tr" />
    </>
  );
}
