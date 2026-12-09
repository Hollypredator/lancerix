import type { Route } from "next";
import { notFound, redirect } from "next/navigation";

import { AgreementForm } from "@/app/(dashboard)/freelancer/new/agreement-form";
import { PageHeading } from "@/components/page-shell";
import { requireRole } from "@/lib/auth/session";
import { kurusToTryInput } from "@/lib/contracts/templates/service-listing";
import { getContract } from "@/lib/data/contracts";
import { DEFAULT_REVISIONS } from "@/lib/validations/agreement";

const EDITABLE = ["REVISION_REQUESTED", "REJECTED"] as const;

/**
 * The freelancer answers a revision request or a rejection with new terms.
 * update_agreement_terms() is the authority; this page only avoids showing a
 * form that would be refused.
 */
export default async function EditOfferPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const session = await requireRole("FREELANCER");
  const { id } = await params;

  const contract = await getContract(id, session.userId);
  if (!contract) notFound();

  const editable =
    contract.product_type === "AGREEMENT" &&
    contract.freelancer_id === session.userId &&
    (EDITABLE as readonly string[]).includes(contract.status);
  if (!editable) redirect(`/contracts/${contract.id}` as Route);

  const clientWords =
    contract.status === "REJECTED" ? contract.rejection_reason : contract.revision_note;

  return (
    <>
      <PageHeading
        title="Teklifi düzenle"
        subtitle={`${contract.counterpartyName} teklifini yeniden inceleyecek. Yeni şartlar gönderilince önceki imzalar geçersiz olur.`}
      />

      {clientWords ? (
        <section className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm dark:border-orange-900 dark:bg-orange-950/40">
          <p className="font-medium text-orange-800 dark:text-orange-200">
            {contract.status === "REJECTED" ? "Müşterinin red gerekçesi" : "Müşterinin değişiklik notu"}
          </p>
          <p className="mt-1 whitespace-pre-wrap text-orange-700 dark:text-orange-300">{clientWords}</p>
        </section>
      ) : null}

      <AgreementForm
        mode="edit"
        contractId={contract.id}
        defaults={{
          title: contract.title,
          scopeOfWork: contract.scope_of_work,
          projectCategory: contract.project_category,
          amount: kurusToTryInput(contract.project_amount_kurus),
          dueDate: contract.due_date ?? "",
          revisionsIncluded: contract.revisions_included ?? DEFAULT_REVISIONS,
          paymentNote: contract.payment_note ?? "",
        }}
      />
    </>
  );
}
