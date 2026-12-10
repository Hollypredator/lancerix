import type { BlogPost } from "@/lib/marketing/blog-posts";
import type { ServicePage } from "@/lib/marketing/service-pages";

/**
 * JSON-LD for the marketplace's public pages. `origin` is always passed in
 * (callers read appUrl()) so this file stays free of server-only imports.
 *
 * No FAQPage: Google retired FAQ rich results, and the FAQ text is already
 * visible on the page for any crawler or answer engine to read.
 */

const PUBLISHER = (origin: string) => ({
  "@type": "Organization",
  name: "Lancerix",
  url: origin,
  logo: { "@type": "ImageObject", url: `${origin}/icon` },
});

function breadcrumbs(origin: string, items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  };
}

export function servicePageJsonLd(
  origin: string,
  page: ServicePage,
  freelancers: { publicId: string; fullName: string }[],
) {
  const url = `${origin}/hizmetler/${page.slug}`;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Service",
      name: page.name,
      serviceType: page.name,
      description: page.intro,
      url,
      areaServed: { "@type": "Country", name: "Türkiye" },
      // Lancerix is the marketplace, not the provider: each freelancer quotes
      // and delivers the work themselves.
      broker: PUBLISHER(origin),
      availableChannel: { "@type": "ServiceChannel", serviceUrl: url },
    },
    breadcrumbs(origin, [
      { name: "Ana Sayfa", path: "/" },
      { name: "Hizmetler", path: "/hizmetler" },
      { name: page.name, path: `/hizmetler/${page.slug}` },
    ]),
  ];
  if (freelancers.length > 0) {
    graph.push({
      "@type": "ItemList",
      name: `${page.name} yapan freelancer'lar`,
      itemListElement: freelancers.map((f, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${origin}/freelancerlar/${f.publicId}`,
        name: f.fullName,
      })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

export function blogPostJsonLd(origin: string, post: BlogPost) {
  const url = `${origin}/blog/${post.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        url,
        mainEntityOfPage: url,
        datePublished: post.published,
        dateModified: post.updated,
        inLanguage: "tr-TR",
        image: `${origin}/opengraph-image`,
        author: {
          "@type": "Person",
          name: "Samed Çoban",
          url: `${origin}/hakkinda`,
        },
        publisher: PUBLISHER(origin),
      },
      breadcrumbs(origin, [
        { name: "Ana Sayfa", path: "/" },
        { name: "Blog", path: "/blog" },
        { name: post.title, path: `/blog/${post.slug}` },
      ]),
    ],
  };
}

export function freelancerProfileJsonLd(
  origin: string,
  f: {
    publicId: string;
    fullName: string;
    headline: string | null;
    bio: string | null;
    location: string | null;
    services: string[];
    websiteUrl: string | null;
    socialUrls: string[];
  },
) {
  const url = `${origin}/freelancerlar/${f.publicId}`;
  const sameAs = [f.websiteUrl, ...f.socialUrls].filter((u): u is string => Boolean(u));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        url,
        mainEntity: {
          "@type": "Person",
          name: f.fullName,
          ...(f.headline ? { jobTitle: f.headline } : {}),
          ...(f.bio ? { description: f.bio } : {}),
          ...(f.location ? { homeLocation: { "@type": "Place", name: f.location } } : {}),
          ...(f.services.length ? { knowsAbout: f.services } : {}),
          ...(sameAs.length ? { sameAs } : {}),
          url,
        },
      },
      breadcrumbs(origin, [
        { name: "Ana Sayfa", path: "/" },
        { name: "Freelancer'lar", path: "/freelancerlar" },
        { name: f.fullName, path: `/freelancerlar/${f.publicId}` },
      ]),
    ],
  };
}

/** Escapes `<` so a value can never close the surrounding <script> tag. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
