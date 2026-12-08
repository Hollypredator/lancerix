"use client";

import { useRef } from "react";

import { gsap, useGSAP } from "@/lib/gsap";
import type { HomeSectionsCopy } from "@/lib/i18n/dictionaries/home-sections";
import { MOTION_OK, SectionTitle, useReveal } from "@/components/home/section-kit";

/** How many bids the illustration counts up to. A drawing of the problem, not a statistic. */
const PILE = 38;

/**
 * "Why is this hard": three cards, each a small drawing of one pain. Each
 * drawing plays once when its card scrolls in, so the pain is shown happening
 * (bids piling up, empty portfolio slots, a chat that never settles).
 */
export function ProblemSection({ copy }: Readonly<{ copy: HomeSectionsCopy["problem"] }>) {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const counter = root.current?.querySelector<HTMLElement>("[data-pile]");
        const pile = { n: 0 };
        gsap
          .timeline({ scrollTrigger: { trigger: "[data-offers]", start: "top 80%", once: true } })
          .from("[data-offer]", { x: -48, autoAlpha: 0, duration: 0.7, ease: "expo.out", stagger: 0.12 })
          .to(
            pile,
            {
              n: PILE,
              duration: 1.4,
              ease: "power2.out",
              onUpdate: () => {
                if (counter) counter.textContent = `+${Math.round(pile.n)}`;
              },
            },
            0,
          );

        gsap.from("[data-slot]", {
          scale: 0.6,
          autoAlpha: 0,
          duration: 0.6,
          ease: "back.out(2)",
          stagger: 0.15,
          scrollTrigger: { trigger: "[data-slots]", start: "top 80%", once: true },
        });

        gsap.from("[data-bubble]", {
          y: 14,
          scale: 0.9,
          autoAlpha: 0,
          duration: 0.5,
          ease: "back.out(1.6)",
          stagger: 0.35,
          scrollTrigger: { trigger: "[data-chat]", start: "top 80%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const visual = "relative grid h-56 place-items-center overflow-hidden bg-muted/60";

  return (
    <section ref={root} aria-labelledby="sorun" className="px-6 py-24 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionTitle id="sorun" tag={copy.tag} title={copy.title} accent={copy.titleAccent} />

        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* bids piling up */}
          <article data-reveal className="overflow-hidden rounded-[1.75rem] border border-border bg-card">
            <div className={visual} data-offers aria-hidden>
              <span className="absolute top-4 right-4 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-xs font-bold text-orange-700 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-300">
                <span data-pile>+{PILE}</span> {copy.offersBadge}
              </span>
              <div className="mt-8 flex w-[78%] flex-col gap-2">
                {[0.45, 0.7, 1, 0.7].map((opacity, i) => (
                  <div
                    key={i}
                    data-offer
                    style={{ opacity }}
                    className="flex h-11 items-center gap-2.5 rounded-xl border border-border bg-card px-3 shadow-sm"
                  >
                    <span className="size-6 shrink-0 rounded-full bg-muted-foreground/20" />
                    <span className="h-1.5 flex-1 rounded-full bg-muted-foreground/15" />
                    {i === 2 ? (
                      <span className="text-xs font-semibold text-foreground/80">{copy.lowestPrice}</span>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
            <h3 className="font-display px-6 pt-6 pb-7 text-center text-xl leading-snug font-bold">{copy.cards[0]}</h3>
          </article>

          {/* nobody knows who did what */}
          <article data-reveal className="overflow-hidden rounded-[1.75rem] border border-border bg-card">
            <div className={visual} aria-hidden>
              <div className="w-[78%] rounded-2xl border border-border bg-card p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="font-display grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">?</span>
                  <div className="flex flex-col gap-2">
                    <span className="h-2 w-28 rounded-full bg-muted-foreground/20" />
                    <span className="h-1.5 w-16 rounded-full bg-muted-foreground/15" />
                  </div>
                </div>
                <div data-slots className="mt-3 grid grid-cols-3 gap-2">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      data-slot
                      className="font-display grid aspect-square place-items-center rounded-xl border-2 border-dashed border-muted-foreground/25 text-xl font-bold text-muted-foreground/50"
                    >
                      ?
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <h3 className="font-display px-6 pt-6 pb-7 text-center text-xl leading-snug font-bold">{copy.cards[1]}</h3>
          </article>

          {/* scattered negotiation */}
          <article data-reveal className="overflow-hidden rounded-[1.75rem] border border-border bg-card">
            <div className={visual} data-chat aria-hidden>
              <div className="flex w-[84%] flex-col gap-2.5">
                {copy.bubbles.map((b, i) => (
                  <span
                    key={b}
                    data-bubble
                    className={
                      "max-w-max rounded-2xl px-3.5 py-2 text-xs font-medium shadow-sm " +
                      (i % 2 === 1
                        ? "self-end bg-foreground text-background"
                        : "border border-border bg-card text-foreground")
                    }
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>
            <h3 className="font-display px-6 pt-6 pb-7 text-center text-xl leading-snug font-bold">{copy.cards[2]}</h3>
          </article>
        </div>
      </div>
    </section>
  );
}
