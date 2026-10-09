import type { Metadata } from "next";

import { DeliverySealClient } from "@/app/teslimat/delivery-seal-client";
import { appUrl } from "@/lib/env.server";
import { pageMetadata, deliverySealJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  id: "deliverySeal",
  locale: "en",
  title: "Forensic Delivery Seal & Statutory Acceptance Counter | Lancerix",
  description:
    "Seal your software deliverables with SHA-256 cryptographic timestamps. Initiate the 7-day statutory review window and generate binding CCP Art. 193 forensic expert dossiers.",
});

export default function EnglishDeliverySealPage() {
  const jsonLd = deliverySealJsonLd({
    origin: appUrl(),
    path: "/en/delivery-seal",
    locale: "en",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <DeliverySealClient locale="en" />
    </>
  );
}
