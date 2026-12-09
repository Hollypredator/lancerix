"use client";

import { useActionState } from "react";

import { useRevisionRight } from "@/app/(dashboard)/agreement-actions";
import { TextArea } from "@/components/field";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";
import type { FormState } from "@/lib/forms";

const INITIAL: FormState = { error: null };

/**
 * The included revisions of a signed agreement. Only the count is tracked:
 * the work itself happens outside the platform, so a revision is never marked
 * done here.
 */
export function RevisionRights({
  contractId,
  included,
  used,
  side,
}: Readonly<{ contractId: string; included: number; used: number; side: "freelancer" | "client" | "observer" }>) {
  const [state, formAction] = useActionState(useRevisionRight, INITIAL);
  const left = Math.max(included - used, 0);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-foreground">
        <span className="tnum text-2xl font-semibold">{left}</span>
        <span className="text-muted-foreground"> / {included} revizyon hakkı kaldı</span>
      </p>

      {side === "client" && left > 0 ? (
        <form action={formAction} className="flex flex-col gap-3">
          <input type="hidden" name="contractId" value={contractId} />
          <label htmlFor="revision-note" className="text-sm font-medium text-foreground">
            Ne değişsin?
          </label>
          <TextArea id="revision-note" name="note" required minLength={5} maxLength={1000} rows={3} />
          <FormFeedback state={state} />
          <div>
            <SubmitButton pendingLabel="Gönderiliyor...">Revizyon hakkı kullan</SubmitButton>
          </div>
        </form>
      ) : null}

      {left === 0 ? (
        <p className="text-sm text-muted-foreground">
          Dahil revizyonlar bitti; ek revizyonu freelancer&apos;la konuşun.
        </p>
      ) : null}

      {side === "freelancer" && left > 0 ? (
        <p className="text-sm text-muted-foreground">
          Müşteri bir revizyon istediğinde e-posta alırsın; not mesajlarda görünür.
        </p>
      ) : null}
    </div>
  );
}
