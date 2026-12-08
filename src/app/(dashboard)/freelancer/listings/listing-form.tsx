"use client";

import { useActionState } from "react";

import { createListing } from "@/app/(dashboard)/freelancer/listings/actions";
import { Field, Select, TextArea, TextInput } from "@/components/field";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";
import type { FormState } from "@/lib/forms";
import { PROJECT_CATEGORIES, PROJECT_CATEGORY_INFO } from "@/lib/validations/project-category";

const INITIAL: FormState = { error: null };

export function ListingForm() {
  const [state, action] = useActionState(createListing, INITIAL);
  return (
    <form action={action} className="flex max-w-xl flex-col gap-5">
      <Field label="İlan başlığı" htmlFor="title">
        <TextInput id="title" name="title" placeholder="Örn: 5 sayfalık kurumsal web sitesi" />
      </Field>
      <Field label="Kategori" htmlFor="category">
        <Select id="category" name="category" defaultValue="SOFTWARE">
          {PROJECT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {PROJECT_CATEGORY_INFO[c].label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Ne yapıyorsun?" htmlFor="description">
        <TextArea id="description" name="description" rows={5} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Fiyat (₺)" htmlFor="price">
          <TextInput id="price" name="price" placeholder="Örn: 12.500,00" />
        </Field>
        <Field label="Teslim (gün)" htmlFor="deliveryDays">
          <TextInput id="deliveryDays" name="deliveryDays" inputMode="numeric" placeholder="14" />
        </Field>
        <Field label="Revizyon" htmlFor="revisions">
          <TextInput id="revisions" name="revisions" inputMode="numeric" defaultValue="1" />
        </Field>
      </div>
      <Field label="Pakete dahil (her satıra bir madde)" htmlFor="includes">
        <TextArea id="includes" name="includes" rows={4} />
      </Field>
      <Field label="Kapsam dışı (her satıra bir madde)" htmlFor="excludes">
        <TextArea id="excludes" name="excludes" rows={3} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="publish" defaultChecked /> Hemen yayınla
      </label>
      <FormFeedback state={state} />
      <SubmitButton className="self-start" pendingLabel="Kaydediliyor...">
        İlanı kaydet
      </SubmitButton>
    </form>
  );
}
