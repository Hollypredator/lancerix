import { appUrl } from "@/lib/env.server";
import { PUBLIC_ROUTES } from "@/lib/i18n/config";

/**
 * A route, not a static file, so the links below are built from
 * PUBLIC_ROUTES/appUrl() rather than a hand-typed domain that could drift
 * from reality the way the root layout's stale description already did once
 * tonight. English throughout regardless of viewer -- that's the emerging
 * llms.txt convention, and this file is read by crawlers, not people.
 */
export function GET() {
  const base = appUrl();
  const body = `# Lancerix

> Lancerix is a freelancer marketplace based in Turkey. Clients pick a freelancer by the work they have done: they browse profiles and reference projects, or describe their project and see who fits, then ask one freelancer for a quote and sign a contract with them.

- Freelancers create a profile for free and add reference projects. There are no priced listings and no fee for sending a quote.
- A quote request goes to one freelancer. It is not an auction or a job board.
- Payment happens directly between the client and the freelancer. Lancerix never holds money and takes no commission.
- Lancerix earns from an optional Freelancer Pro membership and an optional paid profile boost, which is labelled as paid wherever it appears.

## Pages

- [Home](${base}${PUBLIC_ROUTES.home.tr}) ([English](${base}${PUBLIC_ROUTES.home.en}))
- [Freelancer directory](${base}/freelancerlar)
- [Agency directory](${base}/ajanslar), listed separately from freelancers
- [How the directory is ordered](${base}/freelancerlar/siralama-politikasi)
- [About](${base}${PUBLIC_ROUTES.about.en})
- [Terms of service](${base}${PUBLIC_ROUTES.terms.en})
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
