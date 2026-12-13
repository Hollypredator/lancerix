import { SERVICE_LABEL, serviceCategory } from "@/lib/validations/services";
import type { ProjectCategory } from "@/lib/validations/project-category";

/**
 * One indexable landing page per catalog service:
 * /freelancerlar/hizmet/logo-tasarim. The slug is the stable catalog value
 * with "-" for "_", so a relabelled service keeps its URL.
 */
export function serviceSlug(value: string): string {
  return value.replaceAll("_", "-");
}

export function servicePath(value: string): string {
  return `/freelancerlar/hizmet/${serviceSlug(value)}`;
}

/** The catalog service a slug names, or null for anything else. */
export function serviceFromSlug(
  slug: string,
): { value: string; label: string; category: ProjectCategory } | null {
  if (!/^[a-z0-9-]{2,40}$/.test(slug)) return null;
  const value = slug.replaceAll("-", "_");
  const category = serviceCategory(value);
  const label = SERVICE_LABEL[value];
  return category && label ? { value, label, category } : null;
}

/**
 * Starting-price range shown on a service page. Only from freelancers who
 * entered a price, and only when at least three did: one or two numbers are
 * an anecdote, not a range.
 */
export function startingPriceRange(
  prices: (number | null)[],
): { min: number; max: number; count: number } | null {
  const known = prices.filter((p): p is number => typeof p === "number" && p > 0);
  if (known.length < 3) return null;
  return { min: Math.min(...known), max: Math.max(...known), count: known.length };
}
