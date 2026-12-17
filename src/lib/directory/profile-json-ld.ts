/**
 * ProfilePage structured data for /freelancerlar/[publicId]. Returned as a
 * string safe to inline in a <script>: name and bio are user input, so "<" is
 * escaped to keep a "</script>" in either from closing the tag.
 */
export function profileJsonLd(p: {
  origin: string;
  publicId: string;
  name: string;
  headline: string | null;
  bio: string | null;
  image: string | null;
  isAgency: boolean;
}): string {
  const url = `${p.origin}/freelancerlar/${p.publicId}`;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url,
    mainEntity: {
      "@type": p.isAgency ? "Organization" : "Person",
      name: p.name,
      url,
      ...(p.headline && !p.isAgency ? { jobTitle: p.headline } : {}),
      ...(p.bio ? { description: p.bio } : {}),
      ...(p.image ? { image: p.image } : {}),
    },
  }).replaceAll("<", "\\u003c");
}
