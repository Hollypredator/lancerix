"use client";

import { useRef } from "react";
import { CheckCircle2 } from "lucide-react";

import { gsap, useGSAP } from "@/lib/gsap";
import type { HomeSectionsCopy } from "@/lib/i18n/dictionaries/home-sections";
import { MOTION_OK, SectionTitle, useReveal } from "@/components/home/section-kit";

const CHIP_ON = ["border-brand", "bg-brand-muted", "text-brand", "shadow-[0_0_0_5px_oklch(0.55_0.25_260/0.12),0_0_28px_oklch(0.55_0.25_260/0.35)]"];

/**
 * "You do the picking": four cards, each showing one part of the real flow.
 * Motion explains each part: the highlighted filter moves from chip to chip
 * (only while the card is on screen), the request line draws to one person,
 * the reference tiles fan out with the scroll, and the contract fills in row
 * by row before both sides sign.
 */
export function SolutionBento({ copy }: Readonly<{ copy: HomeSectionsCopy["solution"] }>) {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // filter chips: the selection walks across the cloud
        const chips = gsap.utils.toArray<HTMLElement>("[data-chip]");
        const walk = gsap.timeline({ repeat: -1, paused: true });
        chips.forEach((chip, i) => {
          walk.call(() => {
            chips.forEach((c) => c.classList.remove(...CHIP_ON));
            chip.classList.add(...CHIP_ON);
          }, undefined, i * 1.6);
        });
        walk.to({}, { duration: 1.6 });
        gsap.timeline({
          scrollTrigger: {
            trigger: "[data-chips]",
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) => (self.isActive ? walk.play() : walk.pause()),
          },
        });

        // one request, one freelancer
        gsap
          .timeline({ scrollTrigger: { trigger: "[data-one]", start: "top 78%", once: true } })
          .from("[data-one-line]", { scaleX: 0, transformOrigin: "left center", duration: 0.8, ease: "power3.inOut" })
          .from("[data-one-pick]", { scale: 0.4, autoAlpha: 0, duration: 0.6, ease: "back.out(2)" }, "-=0.15")
          .to("[data-one-ghost]", { autoAlpha: 0.3, duration: 0.5, stagger: 0.08 }, "<");

        // references fan out with the scroll
        gsap.from("[data-fan]", {
          rotation: 0,
          x: (i: number) => [58, 0, -58][i] ?? 0,
          ease: "none",
          stagger: 0,
          scrollTrigger: { trigger: "[data-fan-wrap]", start: "top 90%", end: "center 55%", scrub: 0.8 },
        });

        // contract fills in, then both sides sign
        gsap
          .timeline({ scrollTrigger: { trigger: "[data-contract]", start: "top 75%", once: true } })
          .from("[data-contract-row]", { x: -24, autoAlpha: 0, duration: 0.5, ease: "expo.out", stagger: 0.12 })
          .from("[data-contract-sig]", { y: 12, autoAlpha: 0, duration: 0.5, ease: "expo.out", stagger: 0.15 })
          .from("[data-contract-ok]", { scale: 0.6, autoAlpha: 0, duration: 0.5, ease: "back.out(2.4)" });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const card = "flex flex-col overflow-hidden rounded-[1.75rem] border border-border bg-card";
  const text = "px-7 pt-2 pb-7";

  return (
    <section ref={root} aria-labelledby="cozum" className="px-6 pb-24 md:pb-28">
      <div className="mx-auto max-w-6xl">
        <SectionTitle id="cozum" title={copy.title} accent={copy.titleAccent} body={copy.body} />

        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
          <article data-reveal className={card}>
            <div data-chips aria-hidden className="grid h-60 place-items-center px-6">
              <div className="flex max-w-[19rem] flex-wrap justify-center gap-2">
                {copy.chips.map((c, i) => (
                  <span
                    key={c}
                    data-chip
                    className={
                      "inline-flex h-9 items-center rounded-full border border-border bg-card px-3.5 text-[13px] font-semibold text-foreground/80 transition-all duration-500 " +
                      (i === 2 ? CHIP_ON.join(" ") : "")
                    }
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
            <div className={text}>
              <h3 className="font-display text-xl font-bold">{copy.filter.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy.filter.body}</p>
            </div>
          </article>

          <article data-reveal className={card}>
            <div data-one aria-hidden className="grid h-60 place-items-center bg-muted/60">
              <div className="flex items-center gap-3">
                <span className="font-display grid size-11 place-items-center rounded-full bg-foreground text-sm font-bold text-background">M</span>
                <span data-one-line className="h-0.5 w-16 rounded-full bg-gradient-to-r from-brand to-brand/30 md:w-20" />
                <span data-one-pick className="font-display bg-brand text-brand-foreground grid size-16 place-items-center rounded-full text-lg font-bold shadow-lg ring-4 ring-brand/15">S</span>
                <div className="flex flex-col gap-2">
                  {["E", "B", "O"].map((l) => (
                    <span key={l} data-one-ghost className="font-display grid size-8 place-items-center rounded-full bg-muted-foreground/15 text-xs font-bold text-muted-foreground">
                      {l}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className={text}>
              <h3 className="font-display text-xl font-bold">{copy.one.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy.one.body}</p>
            </div>
          </article>

          <article data-reveal className={card}>
            <div data-fan-wrap aria-hidden className="grid h-60 place-items-center">
              <div className="relative h-44 w-64">
                {[
                  { cls: "bg-foreground text-background", pos: "left-0 top-4", rot: -8, year: "2025" },
                  { cls: "bg-brand-muted text-foreground", pos: "left-[3.6rem] top-2", rot: -1, year: "2026" },
                  { cls: "bg-brand text-brand-foreground", pos: "left-[7.2rem] top-0", rot: 7, year: "2026" },
                ].map((tile, i) => (
                  <div
                    key={copy.refs.tiles[i]}
                    data-fan
                    style={{ transform: `rotate(${tile.rot}deg)` }}
                    className={`font-display absolute flex h-40 w-32 flex-col justify-between rounded-2xl p-3.5 text-sm leading-tight font-bold shadow-xl ${tile.cls} ${tile.pos}`}
                  >
                    <span className="text-[11px] font-medium opacity-70">{tile.year}</span>
                    {copy.refs.tiles[i]}
                  </div>
                ))}
              </div>
            </div>
            <div className={text}>
              <h3 className="font-display text-xl font-bold">{copy.refs.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy.refs.body}</p>
            </div>
          </article>

          <article data-reveal className={`${card} md:col-span-3 md:flex-row`}>
            <div
              data-contract
              aria-hidden
              className="grid min-h-72 flex-[1.15] place-items-center bg-gradient-to-br from-brand to-[oklch(0.42_0.22_262)] p-8"
            >
              <div className="w-full max-w-md rounded-2xl bg-card p-5 text-foreground shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-bold">{copy.contract.label}</span>
                  <span data-contract-ok className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="size-4" />
                    {copy.contract.signed}
                  </span>
                </div>
                <div className="mt-4 flex flex-col gap-2">
                  {copy.contract.rows.map(([k, v]) => (
                    <div key={k} data-contract-row className="flex justify-between rounded-xl bg-muted px-3 py-2.5 text-[13px] text-muted-foreground">
                      {k} <b className="font-semibold text-foreground">{v}</b>
                    </div>
                  ))}
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {[copy.contract.client, copy.contract.freelancer].map((who) => (
                    <div key={who} data-contract-sig className="flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-[13px] font-semibold">
                      <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                      {who}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-center p-8 md:p-12">
              <h3 className="font-display text-2xl leading-tight font-bold tracking-tight md:text-3xl">{copy.contract.title}</h3>
              <p className="mt-3 max-w-[42ch] text-base leading-relaxed text-muted-foreground">{copy.contract.body}</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
