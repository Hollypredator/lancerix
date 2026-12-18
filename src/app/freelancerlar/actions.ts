"use server";

import { revalidatePath } from "next/cache";
import { trackIfAllowed } from "@/lib/consent/track";

import { requireRole } from "@/lib/auth/session";
import { FAIL, firstIssue, OK, toUserMessage, type FormState } from "@/lib/forms";
import { notifyProjectRequest } from "@/lib/notify/email";
import { createClient } from "@/lib/supabase/server";
import { profileRequestSchema } from "@/lib/validations/directory";

/**
 * "Teklif iste" from a freelancer's profile. The counterparty is the profile's
 * public id, resolved to exactly one freelancer inside create_project_request;
 * the CLIENT-only rule, the self-request check and the 5-per-24h limit live in
 * Postgres. Price and scope come later, from the freelancer's reply.
 */
export async function requestFromProfile(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireRole("CLIENT");

  const parsed = profileRequestSchema.safeParse({
    publicId: formData.get("publicId"),
    title: formData.get("title"),
    brief: formData.get("brief"),
  });
  if (!parsed.success) return FAIL(firstIssue(parsed.error));

  const supabase = await createClient();
  const { data: request, error } = await supabase.rpc("create_project_request", {
    p_freelancer_public_id: parsed.data.publicId,
    p_title: parsed.data.title,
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

  // "Projeni anlat" success metric: a request sent from a brief-prefilled form.
  if (formData.get("fromBrief") === "1") await trackIfAllowed("request_sent_from_brief").catch(() => {});

  return sent.ok
    ? OK("Talebin freelancer'a iletildi. Fiyat ve süreyi o yanıtlayacak, sonra sözleşme hazırlanır.")
    : OK("Talep kaydedildi, ama bildirim e-postası iletilemedi. Freelancer panelinde görecek.");
}
