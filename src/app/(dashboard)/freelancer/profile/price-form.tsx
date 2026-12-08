"use client";

import { useActionState } from "react";

import { saveStartingPrice } from "@/app/(dashboard)/freelancer/profile/actions";
import { Field, TextInput } from "@/components/field";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";
import type { FormState } from "@/lib/forms";

const INITIAL: FormState = { error: null };

export function PriceForm({ defaultValue }: Readonly<{ defaultValue: string }>) {
  const [state, action] = useActionState(saveStartingPrice, INITIAL);
  return (
    <form action={action} className="flex max-w-sm flex-col gap-3">
      <Field label="Başlangıç fiyatı (₺, isteğe bağlı)" htmlFor="price">
        <TextInput id="price" name="price" inputMode="decimal" placeholder="Örn: 5.000,00" defaultValue={defaultValue} />
      </Field>
      <FormFeedback state={state} />
      <SubmitButton className="self-start" pendingLabel="Kaydediliyor...">
        Kaydet
      </SubmitButton>
    </form>
  );
}
