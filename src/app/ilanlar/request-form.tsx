"use client";

import { useActionState } from "react";

import { requestFromListing } from "@/app/ilanlar/actions";
import { TextArea } from "@/components/field";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";
import type { FormState } from "@/lib/forms";

const INITIAL: FormState = { error: null };

export function ListingRequestForm({ listingId }: Readonly<{ listingId: string }>) {
  const [state, action] = useActionState(requestFromListing, INITIAL);
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="listingId" value={listingId} />
      <label htmlFor="brief" className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
        Ne istediğini kısaca anlat
      </label>
      <TextArea
        id="brief"
        name="brief"
        rows={5}
        placeholder="İhtiyacını, varsa takvimini ve beklentini birkaç cümleyle yaz..."
      />
      <FormFeedback state={state} />
      <SubmitButton pendingLabel="Gönderiliyor...">Teklif iste</SubmitButton>
    </form>
  );
}
