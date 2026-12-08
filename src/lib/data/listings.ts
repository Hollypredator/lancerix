import "server-only";

import { createClient } from "@/lib/supabase/server";

export const LISTINGS_PAGE_SIZE = 24;

export type PublicListing = {
  id: string;
  title: string;
  category: string;
  description: string;
  priceKurus: number;
  deliveryDays: number;
  revisions: number;
  includes: string[];
  excludes: string[];
  publishedAt: string;
  freelancerPublicId: string;
  freelancerName: string;
  freelancerHeadline: string | null;
  completedContracts: number;
  freelancerIsPro: boolean;
};

type Row = {
  id: string;
  title: string;
  category: string;
  description: string;
  price_kurus: number;
  delivery_days: number;
  revisions: number;
  includes: string[];
  excludes: string[];
  published_at: string;
  freelancer_public_id: string;
  freelancer_name: string;
  freelancer_headline: string | null;
  completed_contracts: number;
  freelancer_is_pro: boolean;
};

function toListing(r: Row): PublicListing {
  return {
    id: r.id,
    title: r.title,
    category: r.category,
    description: r.description,
    priceKurus: Number(r.price_kurus),
    deliveryDays: r.delivery_days,
    revisions: r.revisions,
    includes: r.includes ?? [],
    excludes: r.excludes ?? [],
    publishedAt: r.published_at,
    freelancerPublicId: r.freelancer_public_id,
    freelancerName: r.freelancer_name,
    freelancerHeadline: r.freelancer_headline,
    completedContracts: Number(r.completed_contracts ?? 0),
    freelancerIsPro: r.freelancer_is_pro === true,
  };
}

/** One page of published listings, newest first. Callable by anon. */
export async function getPublicListings(
  category: string | null,
  page: number,
): Promise<{ items: PublicListing[]; hasMore: boolean }> {
  const supabase = await createClient();
  const offset = Math.max(page - 1, 0) * LISTINGS_PAGE_SIZE;
  // One extra row tells us whether a next page exists without a count query.
  const { data, error } = await supabase.rpc("public_listings", {
    p_category: category ?? undefined,
    p_limit: LISTINGS_PAGE_SIZE + 1,
    p_offset: offset,
  });
  if (error) throw error;
  const rows = (data ?? []) as Row[];
  return {
    items: rows.slice(0, LISTINGS_PAGE_SIZE).map(toListing),
    hasMore: rows.length > LISTINGS_PAGE_SIZE,
  };
}

/** A single published listing, or null (draft, paused, missing). */
export async function getPublicListing(id: string): Promise<PublicListing | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("public_listing", { p_id: id });
  if (error) throw error;
  const row = ((data ?? []) as Row[])[0];
  return row ? toListing(row) : null;
}

/** Active "Öne çıkan" listings (paid boost, still inside its window). */
export async function getFeaturedListings(category: string | null): Promise<PublicListing[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("public_featured_listings", {
    p_category: category ?? undefined,
    p_limit: 6,
  });
  if (error) throw error;
  return ((data ?? []) as Row[]).map(toListing);
}
