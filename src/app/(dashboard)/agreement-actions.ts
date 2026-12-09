"use server";

import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth/session";
import { resolveOfferableRequest } from "@/lib/data/offerable-request";
import { getProjectRequest } from "@/lib/data/project-requests";
import { FAIL, firstIssue, OK, toUserMessage, type FormState } from "@/lib/forms";
import { notifyOfferReceived, notifyRevisionRequested } from "@/lib/notify/email";
import { createClient } from "@/lib/supabase/server";
import { agreementSchema, agreementUpdateSchema } from "@/lib/validations/agreement";

function termsFrom(formData: FormData) {
  return {
    title: formData.get("title") ?? "",
    scopeOfWork: formData.get("scopeOfWork") ?? "",
    projectCategory: formData.get("projectCategory") ?? "",
    amount: formData.get("amount") ?? "",
    dueDate: formData.get("dueDate") ?? "",
    revisionsIncluded: formData.get("revisionsIncluded") ?? "",
    paymentNote: formData.get("paymentNote") ?? "",
  };
}

/**
 * A freelancer's offer on a quote request addressed to them. The request is
 * the only way to reach a client: freelancers no longer invite clients
 * (founder decision, 2026-12-09), so there is no client field to trust.
 */
export async function createAgreement(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireRole("FREELANCER");

  const parsed = agreementSchema.safeParse({
    requestId: formData.get("requestId") ?? "",
    ...termsFrom(formData),
  });
  if (!parsed.success) return FAIL(firstIssue(parsed.error));

  const request = resolveOfferableRequest(
    await getProjectRequest(parsed.data.requestId),
    session.userId,
  );
  if (!request) return FAIL("Bu talebe artık teklif verilemiyor.");

  // One transaction in the database: re-checks the request (locked, OPEN,
  // addressed to this freelancer), inserts the offer and links the request.
  // Direct inserts of AGREEMENT rows are refused by RLS.
  const supabase = await createClient();
  const { data: contract, error } = await supabase.rpc("create_agreement_offer", {
    p_request_id: request.id,
    p_title: parsed.data.title,
    p_scope: parsed.data.scopeOfWork,
    p_amount_kurus: parsed.data.amount,
    p_project_category: parsed.data.projectCategory,
    p_due_date: parsed.data.dueDate,
    p_payment_note: parsed.data.paymentNote,
    p_revisions_included: parsed.data.revisionsIncluded,
  });
  if (error) return FAIL(toUserMessage(error, "Teklif kaydedilemedi."));

  // Best-effort: a failed email must not undo a saved offer.
  await notifyOfferReceived({
    toUserId: request.client_id,
    contractId: contract.id,
    contractTitle: parsed.data.title,
    freelancerName: session.fullName,
    revised: false,
  });

  revalidatePath("/freelancer");
  revalidatePath("/freelancer/requests");
  revalidatePath("/client");
  redirect(`/contracts/${contract.id}` as Route);
}

/** New terms after the client asked for a revision or rejected the offer. */
export async function updateAgreement(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireRole("FREELANCER");

  const parsed = agreementUpdateSchema.safeParse({
    contractId: formData.get("contractId") ?? "",
    ...termsFrom(formData),
  });
  if (!parsed.success) return FAIL(firstIssue(parsed.error));

  const supabase = await createClient();
  const { data: contract, error } = await supabase
    .rpc("update_agreement_terms", {
      p_contract_id: parsed.data.contractId,
      p_title: parsed.data.title,
      p_scope: parsed.data.scopeOfWork,
      p_amount_kurus: parsed.data.amount,
      p_project_category: parsed.data.projectCategory,
      p_due_date: parsed.data.dueDate,
      p_payment_note: parsed.data.paymentNote,
      p_revisions_included: parsed.data.revisionsIncluded,
    });
  if (error) return FAIL(toUserMessage(error, "Teklif güncellenemedi."));

  if (contract.client_id) {
    await notifyOfferReceived({
      toUserId: contract.client_id,
      contractId: contract.id,
      contractTitle: contract.title,
      freelancerName: session.fullName,
      revised: true,
    });
  }

  revalidatePath(`/contracts/${contract.id}`);
  revalidatePath("/freelancer");
  redirect(`/contracts/${contract.id}` as Route);
}

/** The client spends one included revision on a signed agreement. */
export async function useRevisionRight(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireRole("CLIENT");

  const contractId = String(formData.get("contractId") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  if (!contractId) return FAIL("Sözleşme bulunamadı.");
  if (note.length < 5) return FAIL("Revizyon notunu en az 5 karakter olarak yaz.");
  if (note.length > 1000) return FAIL("Revizyon notu en fazla 1000 karakter olabilir.");

  const supabase = await createClient();
  const { data: contract, error } = await supabase
    .rpc("use_revision_right", { p_contract_id: contractId, p_note: note });
  if (error) return FAIL(toUserMessage(error, "Revizyon isteği gönderilemedi."));

  await notifyRevisionRequested({
    toUserId: contract.freelancer_id,
    contractId: contract.id,
    contractTitle: contract.title,
    clientName: session.fullName,
    used: contract.revisions_used,
    included: contract.revisions_included ?? 0,
  });

  revalidatePath(`/contracts/${contract.id}`);
  revalidatePath("/client");
  return OK("Revizyon isteğin freelancer'a iletildi.");
}
