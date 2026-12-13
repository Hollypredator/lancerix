import type { Metadata } from "next";

import { BriefResults } from "@/app/freelancerlar/projen/brief-results";

export const metadata: Metadata = {
  title: "Brief'ine uyan freelancer'lar - Lancerix",
  description: "Projeni anlattın: işine uyan freelancer'lar, referans projeleriyle.",
  robots: { index: false, follow: true },
};

/**
 * "Projeni anlat" results. The brief lives in the tab's sessionStorage, so the
 * whole page is client-rendered and the brief never reaches a URL or a log.
 */
export default function BriefResultsPage() {
  return <BriefResults />;
}
