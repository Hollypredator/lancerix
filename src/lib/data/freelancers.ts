import "server-only";

import { createClient } from "@/lib/supabase/server";
import { serviceValuesFor } from "@/lib/validations/directory";
import type { ProjectCategory } from "@/lib/validations/project-category";

export const DIRECTORY_PAGE_SIZE = 24;

export type PreviewReference = { title: string; year: number | null };
export type ProfileReference = {
  title: string;
  description: string | null;
  url: string | null;
  year: number | null;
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
    startingPriceKurus: r.starting_price_kurus == null ? null : Number(r.starting_price_kurus),
  };
}

/** One page of listed freelancers (Pro first, then newest). Callable by anon. */
export async function getDirectory(
  category: ProjectCategory | null,
  page: number,
): Promise<{ items: DirectoryFreelancer[]; hasMore: boolean }> {
  const supabase = await createClient();
  const offset = Math.max(page - 1, 0) * DIRECTORY_PAGE_SIZE;
  const { data, error } = await supabase.rpc("public_freelancers", {
    p_services: category ? serviceValuesFor(category) : undefined,
    p_limit: DIRECTORY_PAGE_SIZE + 1,
    p_offset: offset,
  });
  if (error) throw error;
  const rows = (data ?? []) as DirectoryRow[];
  return {
    items: rows.slice(0, DIRECTORY_PAGE_SIZE).map(toFreelancer),
    hasMore: rows.length > DIRECTORY_PAGE_SIZE,
  };
}

/** Profiles inside an active paid "Öne çıkar" window. */
export async function getFeaturedFreelancers(
  category: ProjectCategory | null,
  limit = 6,
): Promise<DirectoryFreelancer[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("public_featured_freelancers", {
    p_services: category ? serviceValuesFor(category) : undefined,
    p_limit: limit,
  });
  if (error) throw error;
  return ((data ?? []) as DirectoryRow[]).map(toFreelancer);
}

/** One listed freelancer with every reference project, or null. */
export async function getFreelancerProfile(publicId: string): Promise<FreelancerProfile | null> {
  if (!/^[A-Za-z0-9]{4,32}$/.test(publicId)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("public_freelancer", { p_public_id: publicId });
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
    startingPriceKurus: r.starting_price_kurus == null ? null : Number(r.starting_price_kurus),
  };
}
