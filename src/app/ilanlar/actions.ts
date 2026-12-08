"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/session";
import { FAIL, firstIssue, OK, toUserMessage, type FormState } from "@/lib/forms";
import { notifyProjectRequest } from "@/lib/notify/email";
import { createClient } from "@/lib/supabase/server";
import { listingRequestSchema } from "@/lib/validations/listing";

/**
 * "Teklif iste": a client asks the owner of one published listing to start.
 *
 * The counterparty is never taken from the form. create_project_request()
 * resolves it from the listing id, so a client cannot aim a listing request at
 * someone else, and the CLIENT-only rule, the 5-per-24h limit and the
 * published-only check all live in Postgres.
 */
export async function requestFromListing(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireRole("CLIENT");

  const parsed = listingRequestSchema.safeParse({
    listingId: formData.get("listingId"),
    brief: formData.get("brief"),
  });
  if (!parsed.success) return FAIL(firstIssue(parsed.error));

  const supabase = await createClient();
  const { data: request, error } = await supabase.rpc("create_project_request", {
    p_listing_id: parsed.data.listingId,
    p_brief: parsed.data.brief,
  });

  if (error) return FAIL(toUserMessage(error, "Talep gönderilemedi."));
  if (!request) return FAIL("Talep gönderilemedi.");

  const sent = await notifyProjectRequest({
    toUserId: request.freelancer_id,
    fallbackEmail: request.freelancer_email,
    requestId: request.id,
    title: request.title,
    clientName: session.fullName,
  });

  revalidatePath("/client/requests");

  return sent.ok
    ? OK("Talebin freelancer'a iletildi. Kapsamı onaylarsa sözleşme taslağı hazırlanır.")
    : OK("Talep kaydedildi, ama bildirim e-postası iletilemedi. Freelancer panelinde görecek.");
}
