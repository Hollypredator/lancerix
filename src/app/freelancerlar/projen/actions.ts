"use server";

import { trackIfAllowed } from "@/lib/consent/track";

import { analyzeBrief } from "@/lib/directory/brief-match";
import { getBriefCandidates, type BriefCandidate, type DirectoryFreelancer } from "@/lib/data/freelancers";
import { briefSchema, catalogServicesSchema } from "@/lib/validations/directory";

export type MatchBriefResult =
  | {
      ok: true;
      services: string[];
      title: string;
      items: BriefCandidate[];
      hasMore: boolean;
      featured: DirectoryFreelancer[];
      /** Agencies that fit the brief, a list of their own. First page only. */
      agencies: BriefCandidate[];
    }
  | { ok: false; error: string };

/**
 * "Projeni anlat": freelancers that fit a client's brief. Without `services`
 * the brief is analyzed (keywords only, no API) and counted; with them (chip
 * edits, next page) they are used as given. The brief is never stored and
 * never sent anywhere: analytics get counts only.
 */
export async function matchBrief(input: {
  brief: string;
  services?: string[];
  page?: number;
}): Promise<MatchBriefResult> {
  const brief = briefSchema.safeParse(input.brief);
  if (!brief.success) return { ok: false, error: brief.error.issues[0]?.message ?? "Brief geçersiz." };

  const page = Number.isInteger(input.page) && (input.page ?? 1) > 0 ? (input.page as number) : 1;

  let services: string[];
  let title = "";
  if (input.services === undefined) {
    const analysis = analyzeBrief(brief.data);
    services = analysis.services;
    title = analysis.title;
    await trackIfAllowed("brief_submitted", { services: services.length, source: analysis.source }).catch(() => {});
  } else {
    services = catalogServicesSchema.parse(input.services);
  }

  try {
    const [result, agencies] = await Promise.all([
      getBriefCandidates(services, brief.data, page),
      page === 1 ? getBriefCandidates(services, brief.data, 1, true) : null,
    ]);
    return { ok: true, services, title, ...result, agencies: agencies?.items ?? [] };
  } catch (error) {
    console.error("[matchBrief] search failed:", error);
    return { ok: false, error: "Arama şu an yapılamadı, biraz sonra tekrar dene." };
  }
}
