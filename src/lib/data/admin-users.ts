import "server-only";

import type { Tables } from "@/lib/supabase/database.types";
import {
  listIncomingRequests,
  listOutgoingRequests,
  type ProjectRequestRow,
} from "@/lib/data/project-requests";
import { createClient } from "@/lib/supabase/server";

export type Profile = Tables<"profiles">;
export type Company = Tables<"companies">;
export type Contract = Tables<"contracts">;
export type QaReviewer = Tables<"qa_reviewers">;

export type ProfileCard = Profile & { contractCount: number };

/**
 * Every profile of one role, newest first, with how many contracts they are a
 * party to. The count comes from one contracts query rather than one per
 * profile -- N+1 here would mean N+1 round trips to list a page of cards.
 */
export async function listProfilesByRole(
  role: "FREELANCER" | "CLIENT",
): Promise<ProfileCard[]> {
  const supabase = await createClient();

  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", role)
    .order("created_at", { ascending: false });
  if (error) throw error;

  const column = role === "FREELANCER" ? "freelancer_id" : "client_id";
  const { data: contracts, error: contractsError } = await supabase
    .from("contracts")
    .select(column);
  if (contractsError) throw contractsError;

  const counts = new Map<string, number>();
  for (const row of contracts ?? []) {
    const id = (row as Record<string, string | null>)[column];
    if (!id) continue;
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  return (profiles ?? []).map((p) => ({
    ...p,
    contractCount: counts.get(p.id) ?? 0,
  }));
}

export type ReviewerCard = QaReviewer & {
  profile: Pick<Profile, "full_name" | "email" | "public_id"> | null;
  /** profile's name when there is one, else the reviewer's own full_name (2026-09-06: reviewers no longer need a Lancerix account). */
  displayName: string;
  displayEmail: string;
  hasAccount: boolean;
};

/** Every QA reviewer, newest first, with the profile identity behind the card. */
export async function listReviewersWithProfile(): Promise<ReviewerCard[]> {
  const supabase = await createClient();

  // Active first, grouped by level, most experienced first within a level --
  // the ordering a human managing the roster actually wants. Mirrors the
  // sort the standalone reviewers page used before it switched to this query
  // (2026-09-06 review: that page duplicated this query without the profile
  // join, which is why it could never show a name).
  const { data, error } = await supabase
    .from("qa_reviewers")
    .select("*, profile:profiles(full_name, email, public_id)")
    .order("active", { ascending: false })
    .order("level", { ascending: true })
    .order("years_experience", { ascending: false });
  if (error) throw error;

  // profile is null for a reviewer added by email with no Lancerix account
  // yet (2026-09-06 four-role audit, Finding 1) -- these used to be silently
  // dropped here (.filter((r) => r.profile)) because the standalone page
  // could not show a name for them; qa_reviewers.full_name/email now cover
  // that case instead of hiding the row.
  return (data ?? []).map((r) => {
    const profile = r.profile as ReviewerCard["profile"];
    return {
      ...r,
      profile,
      displayName: profile?.full_name ?? r.full_name ?? "İsimsiz",
      displayEmail: profile?.email ?? r.email ?? "",
      hasAccount: profile !== null,
    };
  });
}

export type AdminUserNote = Tables<"admin_user_notes"> & {
  author: Pick<Profile, "full_name"> | null;
};

export type AdminReference = {
  id: string;
  title: string;
  description: string | null;
  url: string | null;
  year: number | null;
  image_path: string | null;
  image_frame: string;
};

export type AdminContractRow = Pick<
  Contract,
  "id" | "title" | "created_at" | "status" | "reference" | "product_type"
>;

export type ProfileDetail = Profile & {
  contractsAsFreelancer: AdminContractRow[];
  contractsAsClient: AdminContractRow[];
  requestsAsFreelancer: ProjectRequestRow[];
  requestsAsClient: ProjectRequestRow[];
  references: AdminReference[];
  membership: { status: string; current_period_end: string | null } | null;
  boosts: { paid: number; lastPaidAt: string | null };
  notes: AdminUserNote[];
};

/**
 * One profile's full picture in the marketplace model: the public profile and
 * its reference projects, Pro and boosts, the quote requests and contracts it
 * is party to, and the admin's notes.
 */
export async function getProfileDetail(
  profileId: string,
): Promise<ProfileDetail | null> {
  const supabase = await createClient();

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", profileId)
    .maybeSingle();
  if (error) throw error;
  if (!profile) return null;

  const contractCols = "id, title, created_at, status, reference, product_type";
  // listIncomingRequests/listOutgoingRequests are the same reads the
  // freelancer and client /requests pages use; RLS's admin branch
  // (20260906000000) lets them see profileId's rows.
  const [
    asFreelancerRes,
    asClientRes,
    referencesRes,
    membershipRes,
    boostsRes,
    notesRes,
    requestsAsFreelancer,
    requestsAsClient,
  ] = await Promise.all([
    supabase
      .from("contracts")
      .select(contractCols)
      .eq("freelancer_id", profileId)
      .order("created_at", { ascending: false }),
    supabase
      .from("contracts")
      .select(contractCols)
      .eq("client_id", profileId)
      .order("created_at", { ascending: false }),
    supabase
      .from("profile_references")
      .select("id, title, description, url, year, image_path, image_frame")
      .eq("freelancer_id", profileId)
      .order("sort", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("freelancer_memberships")
      .select("status, current_period_end")
      .eq("freelancer_id", profileId)
      .maybeSingle(),
    supabase
      .from("profile_boosts")
      .select("paid_at")
      .eq("freelancer_id", profileId)
      .eq("payment_status", "PAID")
      .order("paid_at", { ascending: false }),
    supabase
      .from("admin_user_notes")
      .select("*, author:profiles!admin_user_notes_author_id_fkey(full_name)")
      .eq("profile_id", profileId)
      .order("created_at", { ascending: false }),
    listIncomingRequests(profileId),
    listOutgoingRequests(profileId),
  ]);

  for (const res of [
    asFreelancerRes,
    asClientRes,
    referencesRes,
    membershipRes,
    boostsRes,
    notesRes,
  ]) {
    if (res.error) throw res.error;
  }
  const boosts = boostsRes.data ?? [];

  return {
    ...profile,
    contractsAsFreelancer: asFreelancerRes.data ?? [],
    contractsAsClient: asClientRes.data ?? [],
    requestsAsFreelancer,
    requestsAsClient,
    references: referencesRes.data ?? [],
    membership: membershipRes.data ?? null,
    boosts: { paid: boosts.length, lastPaidAt: boosts[0]?.paid_at ?? null },
    notes: (notesRes.data ?? []) as AdminUserNote[],
  };
}
