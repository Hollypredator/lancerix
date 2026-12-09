"use client";

import type { ReactNode, RefObject } from "react";

import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Motion is only added when the visitor has not asked for less of it. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/**
 * Fades every `[data-reveal]` inside `scope` up into place the first time it
 * enters the viewport, in small batches so a row of cards arrives in order.
 * Purpose: hierarchy, the section's words land before its decoration.
 */
export function useReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", scope.current);
        if (items.length === 0) return;
        gsap.set(items, { autoAlpha: 0, y: 28 });
        ScrollTrigger.batch(items, {
          start: "top 88%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.08 }),
        });
      });
      return () => mm.revert();
    },
    { scope },
  );
}

/** Small rounded label above a section title. Used on a few sections only. */
export function PillTag({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <span className="inline-flex h-7 items-center rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground/80 shadow-sm">
      {children}
    </span>
  );
}

/** Centred section heading; the accent words take the brand colour. */
export function SectionTitle({
  tag,
  title,
  accent,
  body,
  id,
  align = "center",
}: Readonly<{ tag?: string; title: string; accent: string; body?: string; id?: string; align?: "center" | "left" }>) {
  const left = align === "left";
  return (
    <div className={left ? "max-w-3xl text-left" : "mx-auto max-w-3xl text-center"} data-reveal>
      {tag ? <PillTag>{tag}</PillTag> : null}
      <h2
        id={id}
        className={`font-display mt-4 max-w-[20ch] ${left ? "" : "mx-auto"} font-bold tracking-tight text-balance text-foreground`}
        style={{ fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.08 }}
      >
        {title} <span className="text-brand">{accent}</span>
      </h2>
      {body ? (
        <p className={`mt-4 max-w-[54ch] ${left ? "" : "mx-auto"} text-base leading-relaxed text-muted-foreground md:text-lg`}>{body}</p>
      ) : null}
    </div>
  );
}

/** Two-letter initials for an avatar disc. */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toLocaleUpperCase("tr-TR"))
    .join("");
}
