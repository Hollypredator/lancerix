"use client";

import { useId, useRef, useState } from "react";
import { Plus } from "lucide-react";

import { SectionTitle, useReveal } from "@/components/home/section-kit";
import type { HomeSectionsCopy } from "@/lib/i18n/dictionaries/home-sections";

/**
 * FAQ accordion, one answer open at a time. Answers stay in the DOM (grid-rows
 * collapse) so they are readable by search engines and screen readers.
 */
export function HomeFaq({ copy }: Readonly<{ copy: HomeSectionsCopy["faq"] }>) {
  const root = useRef<HTMLElement>(null);
  const ids = useId();
  const [open, setOpen] = useState<number | null>(0);
  useReveal(root);

  return (
    <section ref={root} id="sss" aria-labelledby="sss-baslik" className="scroll-mt-24 px-6 py-24 md:py-28">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 md:grid-cols-[4fr_7fr] md:gap-16">
        <div className="md:sticky md:top-28 md:self-start">
          <SectionTitle id="sss-baslik" title={copy.title} accent={copy.titleAccent} align="left" />
        </div>

        <ul className="flex flex-col gap-3">
          {copy.items.map((item, i) => {
            const isOpen = open === i;
            return (
              <li key={item.q} data-reveal className="rounded-[1.5rem] border border-border bg-card">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${ids}-a${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left text-base font-semibold text-foreground md:text-lg"
                  >
                    {item.q}
                    <Plus
                      className={`size-5 shrink-0 text-muted-foreground transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}
                      aria-hidden
                    />
                  </button>
                </h3>
                <div
                  id={`${ids}-a${i}`}
                  className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[62ch] px-6 pb-6 text-[15px] leading-relaxed text-muted-foreground">{item.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
