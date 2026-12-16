"use client";

import { useActionState, useEffect, useState } from "react";

import { requestFromProfile } from "@/app/freelancerlar/actions";
import { Field, TextArea, TextInput } from "@/components/field";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";
import { clearBrief, readBrief, type StoredBrief } from "@/lib/directory/brief-storage";
import type { FormState } from "@/lib/forms";

const INITIAL: FormState = { error: null };

export function ProfileRequestForm({ publicId }: Readonly<{ publicId: string }>) {
  const [state, action] = useActionState(requestFromProfile, INITIAL);
  // "Projeni anlat": a brief written on the homepage fills the form, even after sign-up.
  const [stored, setStored] = useState<StoredBrief | null>(null);

  useEffect(() => {
    setStored(readBrief());
  }, []);

  // After a successful send the brief is done: drop it from storage and from
  // the form, so React's post-action reset does not refill it for a duplicate.
  useEffect(() => {
    if (state.ok) {
      clearBrief();
      setStored(null);
    }
  }, [state.ok]);

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="publicId" value={publicId} />
      {stored ? (
        <>
          <input type="hidden" name="fromBrief" value="1" />
          <p className="text-xs text-muted-foreground">Brief&apos;in forma eklendi, göndermeden önce düzenleyebilirsin.</p>
        </>
      ) : null}
      <Field label="Proje başlığı" htmlFor="title">
        <TextInput
          key={stored ? "brief-title" : "title"}
          id="title"
          name="title"
          defaultValue={stored?.title ?? ""}
          placeholder="Örn: Kurumsal web sitesi yenileme"
        />
      </Field>
      <Field label="Ne istediğini anlat" htmlFor="brief">
        <TextArea
          key={stored ? "brief-body" : "brief"}
          id="brief"
          name="brief"
          rows={5}
          defaultValue={stored?.brief ?? ""}
          placeholder="İhtiyacını, hedefini, varsa takvimini ve bütçeni yaz..."
        />
      </Field>
      <FormFeedback state={state} />
      <SubmitButton pendingLabel="Gönderiliyor...">Teklif iste</SubmitButton>
    </form>
  );
}
