"use client";

import { useActionState } from "react";

import { requestFromProfile } from "@/app/freelancerlar/actions";
import { Field, TextArea, TextInput } from "@/components/field";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";
import type { FormState } from "@/lib/forms";

const INITIAL: FormState = { error: null };

export function ProfileRequestForm({ publicId }: Readonly<{ publicId: string }>) {
  const [state, action] = useActionState(requestFromProfile, INITIAL);
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="publicId" value={publicId} />
      <Field label="Proje başlığı" htmlFor="title">
        <TextInput id="title" name="title" placeholder="Örn: Kurumsal web sitesi yenileme" />
      </Field>
      <Field label="Ne istediğini anlat" htmlFor="brief">
        <TextArea
          id="brief"
          name="brief"
          rows={5}
          placeholder="İhtiyacını, hedefini, varsa takvimini ve bütçeni yaz..."
        />
      </Field>
      <FormFeedback state={state} />
      <SubmitButton pendingLabel="Gönderiliyor...">Teklif iste</SubmitButton>
    </form>
  );
}
