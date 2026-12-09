import type { Tables } from "@/lib/supabase/database.types";

/**
 * The request a freelancer may answer with an offer: still OPEN and addressed
 * to them. Anything else (answered, someone else's, missing) is null, so the
 * offer form shows its empty state and createAgreement refuses on the server.
 */
export function resolveOfferableRequest(
  request: Tables<"project_requests"> | null,
  freelancerId: string,
): Tables<"project_requests"> | null {
  if (!request) return null;
  if (request.status !== "OPEN") return null;
  if (request.freelancer_id !== freelancerId) return null;
  return request;
}
