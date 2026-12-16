"use client";

import { useActionState, useState } from "react";

import { saveProfileKind } from "@/app/(dashboard)/freelancer/profile/actions";
import { Field } from "@/components/field";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";
import type { FormState } from "@/lib/forms";
import { TEAM_SIZES } from "@/lib/validations/directory";

const INITIAL: FormState = { error: null };
const selectClass = "w-full rounded-xl border border-border bg-background px-3 py-2 text-sm";

export function KindForm({
  isAgency,
  teamSize,
}: Readonly<{ isAgency: boolean; teamSize: string | null }>) {
  const [state, action] = useActionState(saveProfileKind, INITIAL);
  const [kind, setKind] = useState(isAgency ? "agency" : "freelancer");
  const [size, setSize] = useState(teamSize ?? "");
  return (
    <form action={action} className="flex max-w-sm flex-col gap-3">
      <Field label="Profil türü" htmlFor="kind">
        <select id="kind" name="kind" value={kind} onChange={(e) => setKind(e.target.value)} className={selectClass}>
          <option value="freelancer">Freelancer (tek kişi)</option>
          <option value="agency">Ajans (ekip)</option>
        </select>
      </Field>
      {kind === "agency" ? (
        <Field label="Ekip büyüklüğü (isteğe bağlı)" htmlFor="teamSize">
          <select id="teamSize" name="teamSize" value={size} onChange={(e) => setSize(e.target.value)} className={selectClass}>
            <option value="">Belirtmek istemiyorum</option>
            {TEAM_SIZES.map((t) => (
              <option key={t} value={t}>
                {t} kişi
              </option>
            ))}
          </select>
        </Field>
      ) : (
        <input type="hidden" name="teamSize" value="" />
      )}
      <FormFeedback state={state} />
      <SubmitButton className="self-start" pendingLabel="Kaydediliyor...">
        Kaydet
      </SubmitButton>
    </form>
  );
}
