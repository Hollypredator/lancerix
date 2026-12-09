"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { useReveal } from "@/components/home/section-kit";
import type { HomeSectionsCopy } from "@/lib/i18n/dictionaries/home-sections";
import { gsap, useGSAP } from "@/lib/gsap";
import { MOTION_OK } from "@/components/home/section-kit";

/** Canva photo for this section (2026-12-09); null shows a tinted panel instead. */
const PHOTO: string | null = "/home/freelancer.jpg";

/**
 * The freelancer's side of the page: a photo on one side, four plain steps on
 * the other. The photo drifts slightly against the scroll so the split reads
 * as two layers (motion: hierarchy, the copy stays still and legible).
 */
export function ForFreelancers({ copy }: Readonly<{ copy: HomeSectionsCopy["freelancers"] }>) {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          "[data-drift]",
          { yPercent: -6 },
          { yPercent: 6, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="freelancer-icin" className="border-t border-border bg-card px-6 py-24 md:py-28">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 md:grid-cols-[5fr_6fr] md:gap-16">
        <div data-reveal className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-border bg-foreground">
          <div data-drift className="absolute -inset-y-[8%] inset-x-0">
            {PHOTO ? (
              <Image src={PHOTO} alt={copy.alt} fill sizes="(min-width: 768px) 42vw, 100vw" className="object-cover" />
            ) : (
              <div
                aria-hidden
                className="absolute inset-0 bg-[radial-gradient(30rem_24rem_at_30%_20%,oklch(0.55_0.25_260/0.6),transparent_70%),radial-gradient(24rem_20rem_at_90%_90%,oklch(0.55_0.25_260/0.3),transparent_70%)]"
              />
            )}
          </div>
        </div>

        <div>
          <h2
            id="freelancer-icin"
            data-reveal
            className="font-display max-w-[16ch] font-bold tracking-tight text-balance text-foreground"
            style={{ fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.08 }}
          >
            {copy.title} <span className="text-brand">{copy.titleAccent}</span>
          </h2>
          <p data-reveal className="mt-4 max-w-[52ch] text-base leading-relaxed text-muted-foreground md:text-lg">
            {copy.body}
          </p>

          <ol className="mt-9 grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
            {copy.points.map((p, i) => (
              <li key={p.title} data-reveal className="flex gap-4">
                <span className="bg-brand-muted text-brand font-display flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-foreground">{p.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <Link
            data-reveal
            href="/register"
            className="mt-10 inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-7 text-base font-semibold text-background shadow-md transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
          >
            {copy.cta}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
