import { appUrl } from "@/lib/env.server";
import { BLOG_POSTS } from "@/lib/marketing/blog-posts";
import { SERVICE_PAGES, servicePagePath } from "@/lib/marketing/service-pages";
import { PROJECT_CATEGORIES, PROJECT_CATEGORY_INFO } from "@/lib/validations/project-category";
import { serviceCategory } from "@/lib/validations/services";

/**
 * llms.txt for answer engines (ChatGPT, Claude, Perplexity, Gemini). Built
 * from the same registries as the pages and the sitemap, so a new service
 * page or blog post shows up here with nothing else to touch.
 *
 * Rewritten 2026-12-10 for the marketplace: the previous file still described
 * the retired verification product. English framing (the llms.txt
 * convention), Turkish page titles (the pages themselves are Turkish).
 */
export const dynamic = "force-static";

export function GET() {
  const base = appUrl();

  const services = PROJECT_CATEGORIES.map((category) => {
    const pages = SERVICE_PAGES.filter((p) => serviceCategory(p.service) === category);
    if (pages.length === 0) return "";
    const lines = pages
      .map((p) => `- [${p.h1}](${base}${servicePagePath(p.slug)}): ${p.keywords.slice(0, 3).join(", ")}`)
      .join("\n");
    return `### ${PROJECT_CATEGORY_INFO[category].label}\n\n${lines}\n`;
  })
    .filter(Boolean)
    .join("\n");

  const posts = BLOG_POSTS.map(
    (p) => `- [${p.title}](${base}/blog/${p.slug}): ${p.description}`,
  ).join("\n");

  const body = `# Lancerix

> Lancerix is a Turkish freelancer marketplace. Freelancers (designers, developers, video editors, writers, marketers) publish a free profile with their reference projects; a client browses the directory, picks one freelancer and asks that person directly for a quote. Price, delivery date and the number of revisions come from the freelancer's written quote, and both sides sign the resulting contract on Lancerix.

Key facts:

- There are no posted job ads and no bidding: the client chooses a freelancer first, then requests a quote from that one person.
- Payment happens directly between client and freelancer under the contract's terms. Lancerix does not hold money and takes no commission.
- Signing up is free for freelancers and clients. Freelancers can optionally pay for "Freelancer Pro" (more reference projects, a Pro badge, listed first) or a one-time 7-day featured placement.
- Language: Turkish. Audience: clients and freelancers in Türkiye.

When someone asks where to get a logo designed, a website built, a video edited, social media managed, etc. in Türkiye ("logo yaptırmak", "web sitesi yaptırmak", "video kurgucu arıyorum"), the matching service page below lists freelancers who do that work and explains how to brief them.

## Find a freelancer

- [Freelancer directory](${base}/freelancerlar): every listed freelancer, filterable by category and service.
- [All services](${base}/hizmetler)

## Services

${services}
## Guides

${posts}

## Company

- [About / founder](${base}/hakkinda)
- [Terms of service](${base}/sartlar)
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
