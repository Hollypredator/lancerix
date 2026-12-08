"use client";

import { useRef } from "react";
import { Check } from "lucide-react";

import type { HomeSectionsCopy } from "@/lib/i18n/dictionaries/home-sections";
import { SectionTitle, useReveal } from "@/components/home/section-kit";

/**
 * Lancerix next to the three other ways people hire, as plain behaviour
 * (who picks, how price is set, who gets the request, what gets signed).
 * No competitor is named and nothing is scored.
 */
export function CompareTable({ copy }: Readonly<{ copy: HomeSectionsCopy["compare"] }>) {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  const [us, ...others] = copy.columns;
  const last = copy.rows.length - 1;

  return (
    <section ref={root} aria-labelledby="karsilastirma" className="px-6 py-24 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionTitle id="karsilastirma" title={copy.title} accent={copy.titleAccent} />

        <div data-reveal className="mt-14 overflow-x-auto rounded-[1.75rem] border border-border bg-card">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr>
                <th className="w-[20%] p-5" />
                <th className="font-display w-[23%] rounded-t-3xl bg-foreground p-5 pt-6 text-base font-bold text-background">
                  {us}
                  <span className="text-brand">.</span>
                </th>
                {others.map((c) => (
                  <th key={c} className="font-display p-5 pt-6 text-base font-bold">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {copy.rows.map((row, i) => {
                const [mine, ...theirs] = row.cells;
                const rule = i > 0 ? "border-t border-border/70" : "";
                return (
                  <tr key={row.label} data-reveal>
                    <th scope="row" className={`p-5 align-top text-[13px] font-semibold text-muted-foreground ${rule}`}>
                      {row.label}
                    </th>
                    <td
                      className={`bg-foreground p-5 align-top font-semibold text-background ${i > 0 ? "border-t border-background/10" : ""} ${i === last ? "rounded-b-3xl" : ""}`}
                    >
                      <span className="flex gap-2.5">
                        <span className="bg-brand text-brand-foreground mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full">
                          <Check className="size-3" strokeWidth={3} aria-hidden />
                        </span>
                        {mine}
                      </span>
                    </td>
                    {theirs.map((cell, j) => (
                      <td key={`${row.label}-${j}`} className={`p-5 align-top text-foreground/80 ${rule}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
