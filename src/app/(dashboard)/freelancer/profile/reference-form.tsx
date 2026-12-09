"use client";

import { useActionState } from "react";

import { addReference } from "@/app/(dashboard)/freelancer/profile/actions";
import { Field, TextArea, TextInput } from "@/components/field";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";
import type { FormState } from "@/lib/forms";

import { FramePicker, ImagePicker } from "./media-forms";

const INITIAL: FormState = { error: null };

export function ReferenceForm() {
  const [state, action] = useActionState(addReference, INITIAL);
  return (
    <form action={action} className="flex max-w-xl flex-col gap-4">
      <Field label="Proje adı" htmlFor="title">
        <TextInput
          id="title"
          name="title"
          placeholder="Örn: Mobilya mağazası e-ticaret sitesi"
        />
      </Field>
      <Field label="Ne yaptın? (isteğe bağlı)" htmlFor="description">
        <TextArea id="description" name="description" rows={3} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <Field label="Proje bağlantısı (isteğe bağlı)" htmlFor="url">
          <TextInput id="url" name="url" placeholder="https://" />
        </Field>
        <Field label="Yıl" htmlFor="year">
          <TextInput
            id="year"
            name="year"
            inputMode="numeric"
            placeholder="2026"
          />
        </Field>
      </div>
      <Field label="Proje görseli (isteğe bağlı)" htmlFor="image">
        <ImagePicker name="image" id="image" />
      </Field>
      <FramePicker />
      <FormFeedback state={state} />
      <SubmitButton className="self-start" pendingLabel="Ekleniyor...">
        Referansı ekle
      </SubmitButton>
    </form>
  );
}
