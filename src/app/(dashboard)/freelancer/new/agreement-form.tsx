"use client";

import { useActionState } from "react";

import { createAgreement, updateAgreement } from "@/app/(dashboard)/agreement-actions";
import { Field, Select, TextArea, TextInput } from "@/components/field";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";
import type { FormState } from "@/lib/forms";
import { MAX_REVISIONS } from "@/lib/validations/agreement";
import {
  PROJECT_CATEGORIES,
  PROJECT_CATEGORY_INFO,
  type ProjectCategory,
} from "@/lib/validations/project-category";

export type AgreementFormDefaults = {
  title: string;
  scopeOfWork: string;
  projectCategory: ProjectCategory;
  amount: string;
  dueDate: string;
  revisionsIncluded: number;
  paymentNote: string;
};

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
  const [state, formAction] = useActionState(
    mode === "create" ? createAgreement : updateAgreement,
    INITIAL,
  );

  return (
    <form action={formAction} className="flex flex-col gap-6 rounded-xl border border-border bg-card p-6">
      {requestId ? <input type="hidden" name="requestId" value={requestId} /> : null}
      {contractId ? <input type="hidden" name="contractId" value={contractId} /> : null}

      <Field label="Başlık" htmlFor="title">
        <TextInput id="title" name="title" required minLength={3} maxLength={200} defaultValue={defaults.title} />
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
          defaultValue={defaults.scopeOfWork}
        />
      </Field>

      <Field label="Kategori" htmlFor="projectCategory">
        <Select id="projectCategory" name="projectCategory" defaultValue={defaults.projectCategory}>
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
            defaultValue={defaults.amount}
          />
        </Field>

        <Field label="Teslim tarihi" htmlFor="dueDate" hint="İsteğe bağlı">
          <TextInput id="dueDate" name="dueDate" type="date" defaultValue={defaults.dueDate} />
        </Field>

        <Field label="Dahil revizyon" htmlFor="revisionsIncluded" hint={`0 ile ${MAX_REVISIONS} arası`}>
          <TextInput
            id="revisionsIncluded"
            name="revisionsIncluded"
            type="number"
            min={0}
            max={MAX_REVISIONS}
            required
            defaultValue={defaults.revisionsIncluded}
          />
        </Field>
      </div>

      <Field
        label="Ödeme notu"
        htmlFor="paymentNote"
        hint="İsteğe bağlı. Örn. %50 başta, %50 teslimde. Ödeme aranızda, platform dışında yapılır; Lancerix ücret almaz."
      >
        <TextArea id="paymentNote" name="paymentNote" maxLength={1000} rows={3} defaultValue={defaults.paymentNote} />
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
