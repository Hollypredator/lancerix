"use client";

import { useActionState, useState } from "react";

import { createAgreement, updateAgreement } from "@/app/(dashboard)/agreement-actions";
import { Field, Select, TextArea, TextInput } from "@/components/field";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";
import { offerFormValues, type OfferFormValues } from "@/lib/contracts/offer-form-values";
import type { FormState } from "@/lib/forms";
import { MAX_REVISIONS } from "@/lib/validations/agreement";
import { PROJECT_CATEGORIES, PROJECT_CATEGORY_INFO } from "@/lib/validations/project-category";

export type AgreementFormDefaults = OfferFormValues;

const INITIAL: FormState = { error: null };

/**
 * One page, one offer: scope, total price, due date, included revisions and a
 * payment note. Payment happens between the parties, so there are no fee,
 * milestone or acceptance-criteria fields.
 */
export function AgreementForm({
  mode,
  requestId,
  contractId,
  defaults,
}: Readonly<{
  mode: "create" | "edit";
  requestId?: string;
  contractId?: string;
  defaults: AgreementFormDefaults;
}>) {
  // What was last submitted: after a refused submit React resets the form to
  // its defaultValues, so those must be the submitted values, not the
  // originals, or a single validation error wipes the whole offer.
  const [submitted, setSubmitted] = useState<OfferFormValues | null>(null);
  const [state, formAction] = useActionState(async (prev: FormState, formData: FormData) => {
    setSubmitted(offerFormValues(formData, defaults));
    return (mode === "create" ? createAgreement : updateAgreement)(prev, formData);
  }, INITIAL);
  const values = submitted ?? defaults;

  return (
    <form action={formAction} className="flex flex-col gap-6 rounded-xl border border-border bg-card p-6">
      {requestId ? <input type="hidden" name="requestId" value={requestId} /> : null}
      {contractId ? <input type="hidden" name="contractId" value={contractId} /> : null}

      <Field label="Başlık" htmlFor="title">
        <TextInput id="title" name="title" required minLength={3} maxLength={200} defaultValue={values.title} />
      </Field>

      <Field
        label="Kapsam"
        htmlFor="scopeOfWork"
        hint="Ne teslim edeceğini, neyin dahil olmadığını açıkça yaz. Müşteri bu metni imzalar."
      >
        <TextArea
          id="scopeOfWork"
          name="scopeOfWork"
          required
          minLength={20}
          maxLength={8000}
          rows={8}
          defaultValue={values.scopeOfWork}
        />
      </Field>

      <Field label="Kategori" htmlFor="projectCategory">
        <Select
          // Remount on a new value: React does not re-apply a select's defaultValue on form reset.
          key={values.projectCategory}
          id="projectCategory"
          name="projectCategory"
          defaultValue={values.projectCategory}
        >
          {PROJECT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {PROJECT_CATEGORY_INFO[c].label}
            </option>
          ))}
        </Select>
      </Field>

      <div className="grid gap-6 sm:grid-cols-3">
        <Field label="Toplam fiyat (₺)" htmlFor="amount" hint="Örn. 15.000 ya da 12.500,50">
          <TextInput
            id="amount"
            name="amount"
            required
            inputMode="decimal"
            autoComplete="off"
            defaultValue={values.amount}
          />
        </Field>

        <Field label="Teslim tarihi" htmlFor="dueDate" hint="İsteğe bağlı">
          <TextInput id="dueDate" name="dueDate" type="date" defaultValue={values.dueDate} />
        </Field>

        <Field label="Dahil revizyon" htmlFor="revisionsIncluded" hint={`0 ile ${MAX_REVISIONS} arası`}>
          <TextInput
            id="revisionsIncluded"
            name="revisionsIncluded"
            type="number"
            min={0}
            max={MAX_REVISIONS}
            required
            defaultValue={values.revisionsIncluded}
          />
        </Field>
      </div>

      <Field
        label="Ödeme notu"
        htmlFor="paymentNote"
        hint="İsteğe bağlı. Örn. %50 başta, %50 teslimde. Ödeme aranızda, platform dışında yapılır; Lancerix ücret almaz."
      >
        <TextArea id="paymentNote" name="paymentNote" maxLength={1000} rows={3} defaultValue={values.paymentNote} />
      </Field>

      <FormFeedback state={state} />

      <div className="flex justify-end">
        <SubmitButton pendingLabel="Gönderiliyor...">
          {mode === "create" ? "Teklifi gönder" : "Güncel teklifi gönder"}
        </SubmitButton>
      </div>
    </form>
  );
}
