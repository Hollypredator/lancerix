import "server-only";

import { mediaUrl, parseSocialLinks, type SocialLink } from "@/lib/profile-media";
import { createClient } from "@/lib/supabase/server";
import { serviceValuesFor } from "@/lib/validations/directory";
import type { ProjectCategory } from "@/lib/validations/project-category";
import { SERVICE_CATALOG } from "@/lib/validations/services";

export const DIRECTORY_PAGE_SIZE = 24;

export type PreviewReference = {
  title: string;
  year: number | null;
  image_path?: string | null;
  image_frame?: string | null;
  /** Service value this work is starred for, when the freelancer starred it. */
  showcase_service?: string | null;
};
export type ProfileReference = {
  title: string;
  description: string | null;
  url: string | null;
  year: number | null;
  image_path?: string | null;
  image_frame?: string | null;
};

export type DirectoryFreelancer = {
  publicId: string;
  fullName: string;
  headline: string | null;
  bio: string | null;
  location: string | null;
  services: string[];
  isPro: boolean;
  featured: boolean;
  referenceCount: number;
  previewReferences: PreviewReference[];
  completedContracts: number;
  startingPriceKurus: number | null;
  avatarPath: string | null;
  /** 1..100 for the first hundred freelancers, otherwise null. */
  foundingNumber: number | null;
};

export type FreelancerProfile = {
  publicId: string;
  fullName: string;
  headline: string | null;
  bio: string | null;
  location: string | null;
  websiteUrl: string | null;
  services: string[];
  skills: string[];
  isPro: boolean;
  featured: boolean;
  memberSince: string;
  completedContracts: number;
  references: ProfileReference[];
  startingPriceKurus: number | null;
  avatarPath: string | null;
  coverPath: string | null;
  introVideoId: string | null;
  socialLinks: SocialLink[];
  foundingNumber: number | null;
};

type DirectoryRow = {
  public_id: string;
  full_name: string;
  headline: string | null;
  bio: string | null;
  location: string | null;
  services: string[] | null;
  is_pro: boolean;
  featured: boolean;
  reference_count: number;
  preview_references: unknown;
  completed_contracts: number;
  starting_price_kurus: number | null;
  avatar_path: string | null;
  founding_number: number | null;
};

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function toFreelancer(r: DirectoryRow): DirectoryFreelancer {
  return {
    publicId: r.public_id,
    fullName: r.full_name,
    headline: r.headline,
    bio: r.bio,
    location: r.location,
    services: r.services ?? [],
    isPro: r.is_pro === true,
    featured: r.featured === true,
    referenceCount: Number(r.reference_count ?? 0),
    previewReferences: asArray<PreviewReference>(r.preview_references),
    completedContracts: Number(r.completed_contracts ?? 0),
    startingPriceKurus:
      r.starting_price_kurus == null ? null : Number(r.starting_price_kurus),
    avatarPath: r.avatar_path ?? null,
    foundingNumber: r.founding_number ?? null,
  };
}

/** What the directory RPCs filter by: one service wins over its whole category. */
function servicesFilter(
  category: ProjectCategory | null,
  service: string | null,
): string[] | undefined {
  if (service) return [service];
  return category ? serviceValuesFor(category) : undefined;
}

/**
 * One page of listed freelancers (Pro first, then newest). Callable by anon.
 * `service` must already be a catalog value (validate with serviceCategory).
 */
export async function getDirectory(
  category: ProjectCategory | null,
  page: number,
  service: string | null = null,
  agency = false,
): Promise<{ items: DirectoryFreelancer[]; hasMore: boolean }> {
  const supabase = await createClient();
  const offset = Math.max(page - 1, 0) * DIRECTORY_PAGE_SIZE;
  const { data, error } = await supabase.rpc("public_freelancers", {
    p_services: servicesFilter(category, service),
    p_limit: DIRECTORY_PAGE_SIZE + 1,
    p_offset: offset,
    ...(agency ? { p_agency: true } : {}),
  });
  if (error) throw error;
  const rows = (data ?? []) as DirectoryRow[];
  return {
    items: rows.slice(0, DIRECTORY_PAGE_SIZE).map(toFreelancer),
    hasMore: rows.length > DIRECTORY_PAGE_SIZE,
  };
}

/** One reference project as the homepage gallery shows it. */
export type HomeReference = {
  key: string;
  title: string;
  year: number | null;
  category: ProjectCategory | null;
  serviceLabel: string | null;
  freelancerName: string;
  publicId: string;
  /** Public URL of the project image, when the freelancer uploaded one. */
  imageUrl: string | null;
  /** Public URL of the freelancer's profile photo, when there is one. */
  avatarUrl: string | null;
};

export type HomeDirectory = {
  /** Listed profiles on the first directory page (24 at most). */
  freelancerCount: number;
  /** False when there are more profiles than the first page holds. */
  countIsExact: boolean;
  /** Sum of reference projects, only when countIsExact (else it would undercount). */
  referenceCount: number | null;
  references: HomeReference[];
  agencies: DirectoryFreelancer[];
};

const SERVICE_CATEGORY = new Map<
  string,
  { category: ProjectCategory; label: string }
>(
  (
    Object.entries(SERVICE_CATALOG) as [
      ProjectCategory,
      (typeof SERVICE_CATALOG)[ProjectCategory],
    ][]
  ).flatMap(([category, group]) =>
    group.items.map((i) => [i.value, { category, label: i.label }] as const),
  ),
);

/** One row of the public_reference_gallery RPC. */
type GalleryRow = {
  public_id: string;
  full_name: string;
  avatar_path: string | null;
  services: string[] | null;
  title: string;
  year: number | null;
  image_path: string | null;
  showcase_service: string | null;
  pos: number;
};

/**
 * Real figures and reference projects for the homepage. The gallery lists every
 * reference of every listed freelancer: each profile leads with its starred
 * work, or its first-entered reference when nothing is starred, and the RPC
 * interleaves profiles by position so a single name cannot fill the grid.
 * Never throws: the landing page must render even when a read fails.
 */
/** Agencies for the homepage showcase. Empty on any failure: the homepage never depends on it. */
async function getHomeAgencies(): Promise<DirectoryFreelancer[]> {
  try {
    return (await getDirectory(null, 1, null, true)).items.slice(0, 6);
  } catch (e) {
    console.error("[FAIL] home agencies", e);
    return [];
  }
}

export async function getHomeDirectory(limit = 48): Promise<HomeDirectory> {
  const agenciesPromise = getHomeAgencies();
  try {
    const supabase = await createClient();
    const [page, gallery] = await Promise.all([
      getDirectory(null, 1),
      supabase.rpc('public_reference_gallery', { p_limit: limit }),
    ]);
    if (gallery.error) throw gallery.error;

    const rows = (gallery.data ?? []) as GalleryRow[];
    const references: HomeReference[] = rows.map((r, i) => {
      const service =
        (r.showcase_service ? SERVICE_CATEGORY.get(r.showcase_service) : null) ??
        (r.services ?? []).map((s) => SERVICE_CATEGORY.get(s)).find(Boolean) ??
        null;
      return {
        key: `${r.public_id}-${i}`,
        title: r.title,
        year: r.year,
        category: service?.category ?? null,
        serviceLabel: service?.label ?? null,
        freelancerName: r.full_name,
        publicId: r.public_id,
        imageUrl: mediaUrl(r.image_path),
        avatarUrl: mediaUrl(r.avatar_path),
      };
    });

    return {
      freelancerCount: page.items.length,
      countIsExact: !page.hasMore,
      referenceCount: page.hasMore
        ? null
        : page.items.reduce((n, f) => n + f.referenceCount, 0),
      references,
      agencies: await agenciesPromise,
    };
  } catch (e) {
    console.error("[FAIL] home directory", e);
    return {
      freelancerCount: 0,
      countIsExact: true,
      referenceCount: null,
      references: [],
      agencies: await agenciesPromise,
    };
  }
}

/** Profiles inside an active paid "Öne çıkar" window. */
export async function getFeaturedFreelancers(
  category: ProjectCategory | null,
  limit = 6,
  service: string | null = null,
  agency = false,
): Promise<DirectoryFreelancer[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("public_featured_freelancers", {
    p_services: servicesFilter(category, service),
    p_limit: limit,
    ...(agency ? { p_agency: true } : {}),
  });
  if (error) throw error;
  return ((data ?? []) as DirectoryRow[]).map(toFreelancer);
}

export type BriefCandidate = DirectoryFreelancer & { matchReference: string | null };

/**
 * "Projeni anlat" results: freelancers that fit a brief (similar reference
 * first, then Pro, then rank, then newest; see public_brief_candidates).
 * `services` must already be catalog values; empty means no service filter.
 * The paid featured strip comes back separately, on page 1 only.
 */
export async function getBriefCandidates(
  services: string[],
  query: string,
  page: number,
  agency = false,
): Promise<{ items: BriefCandidate[]; hasMore: boolean; featured: DirectoryFreelancer[] }> {
  const supabase = await createClient();
  const filter = services.length > 0 ? services : undefined;
  const offset = Math.max(page - 1, 0) * DIRECTORY_PAGE_SIZE;
  const [candidates, featured] = await Promise.all([
    supabase.rpc("public_brief_candidates", {
      p_services: filter,
      p_query: query,
      p_limit: DIRECTORY_PAGE_SIZE + 1,
      p_offset: offset,
      ...(agency ? { p_agency: true } : {}),
    }),
    page <= 1 && !agency
      ? supabase.rpc("public_featured_freelancers", { p_services: filter, p_limit: 6 })
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (candidates.error) throw candidates.error;
  if (featured.error) throw featured.error;
  const rows = (candidates.data ?? []) as (DirectoryRow & { match_reference: string | null })[];
  return {
    items: rows.slice(0, DIRECTORY_PAGE_SIZE).map((r) => ({
      ...toFreelancer(r),
      matchReference: r.match_reference ?? null,
    })),
    hasMore: rows.length > DIRECTORY_PAGE_SIZE,
    featured: ((featured.data ?? []) as DirectoryRow[]).map(toFreelancer),
  };
}

/** One listed freelancer with every reference project, or null. */
export async function getFreelancerProfile(
  publicId: string,
): Promise<FreelancerProfile | null> {
  if (!/^[A-Za-z0-9]{4,32}$/.test(publicId)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("public_freelancer", {
    p_public_id: publicId,
  });
  if (error) throw error;
  const r = (data ?? [])[0];
  if (!r) return null;
  return {
    publicId: r.public_id,
    fullName: r.full_name,
    headline: r.headline,
    bio: r.bio,
    location: r.location,
    websiteUrl: r.website_url,
    services: r.services ?? [],
    skills: r.skills ?? [],
    isPro: r.is_pro === true,
    featured: r.featured === true,
    memberSince: r.member_since,
    completedContracts: Number(r.completed_contracts ?? 0),
    references: asArray<ProfileReference>(r.project_references),
    startingPriceKurus:
      r.starting_price_kurus == null ? null : Number(r.starting_price_kurus),
    avatarPath: r.avatar_path ?? null,
    coverPath: r.cover_path ?? null,
    introVideoId: r.intro_video_id ?? null,
    socialLinks: parseSocialLinks(r.social_links),
    foundingNumber: r.founding_number ?? null,
  };
}

/**
 * Set when the listed profile is an agency (with its team size, if stated),
 * null for a freelancer. A failed read shows the profile as a freelancer
 * rather than taking the page down.
 */
export async function getAgencyInfo(
  publicId: string,
): Promise<{ teamSize: string | null } | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("public_agency_info", {
    p_public_id: publicId,
  });
  if (error) {
    console.error("[FAIL] agency info", error);
    return null;
  }
  const r = (data ?? [])[0];
  return r ? { teamSize: r.team_size } : null;
}
