"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { saveBrief } from "@/lib/directory/brief-storage";
import type { HomeSectionsCopy } from "@/lib/i18n/dictionaries/home-sections";
import { briefSchema } from "@/lib/validations/directory";

/**
 * "Projeni anlat": the client writes the project in a few sentences; the brief
 * goes to this tab's sessionStorage (never the URL) and the results page reads it.
 */
export function BriefForm({ copy }: Readonly<{ copy: HomeSectionsCopy["search"]["brief"] }>) {
  const router = useRouter();
  const id = useId();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = briefSchema.safeParse(text);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? null);
      return;
    }
    saveBrief({ brief: parsed.data, title: "" });
    router.push("/freelancerlar/projen");
  };

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-2 rounded-[1.75rem] border border-border bg-card p-2 text-left shadow-xl shadow-foreground/5"
    >
      <div className="flex flex-col gap-1 md:flex-row md:items-end">
        <div className="flex min-w-0 flex-1 flex-col rounded-2xl px-5 py-2.5 transition-colors focus-within:bg-muted/70">
          <label htmlFor={id} className="text-[11px] font-semibold text-muted-foreground">
            {copy.label}
          </label>
          <textarea
            id={id}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError(null);
            }}
            rows={2}
            maxLength={1000}
            placeholder={copy.placeholder}
            aria-invalid={error ? true : undefined}
            aria-describedby={`${id}-hint`}
            className="w-full resize-none bg-transparent text-[15px] font-medium text-foreground outline-none placeholder:text-muted-foreground/70"
          />
        </div>
        <button
          type="submit"
          className="inline-flex h-14 items-center justify-center gap-2 rounded-[1.25rem] bg-foreground px-7 text-[15px] font-semibold whitespace-nowrap text-background shadow-md transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
        >
          {copy.submit}
          <ArrowRight className="size-4" aria-hidden />
        </button>
      </div>
      <p id={`${id}-hint`} className={`px-5 pb-1 text-xs ${error ? "text-red-600 dark:text-red-400" : "text-muted-foreground"}`}>
        {error ?? copy.privacy}
      </p>
    </form>
  );
}
