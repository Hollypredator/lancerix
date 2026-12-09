"use client";

import { useActionState, useState } from "react";

import { unlistProfile, type FormState } from "@/app/(dashboard)/admin/actions";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";

const INITIAL: FormState = { error: null };

/** Two-step: open, give a reason (logged in the audit trail), confirm. */
export function UnlistForm({ profileId }: Readonly<{ profileId: string }>) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(unlistProfile, INITIAL);

  if (state.ok) return <p className="text-xs text-emerald-700 dark:text-emerald-400">{state.ok}</p>;
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-xs font-semibold text-rose-700 underline underline-offset-4 dark:text-rose-400"
      >
        Yayından kaldır
      </button>
    );
  }
  return (
    <form action={action} className="flex w-full max-w-sm flex-col gap-2">
      <input type="hidden" name="profileId" value={profileId} />
      <input
        name="reason"
        required
        minLength={3}
        maxLength={500}
        placeholder="Gerekçe (kayıt defterine yazılır)"
        className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm"
      />
      <FormFeedback state={state} />
      <div className="flex items-center gap-3">
        <SubmitButton tone="danger" pendingLabel="Kaldırılıyor...">
          Yayından kaldır
        </SubmitButton>
        <button type="button" onClick={() => setOpen(false)} className="text-xs text-muted-foreground">
          Vazgeç
        </button>
      </div>
    </form>
  );
}
