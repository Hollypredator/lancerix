"use client";

import { useMemo, useRef, useState } from "react";
import type { Route } from "next";
import Link from "next/link";

import { Flip, gsap, useGSAP } from "@/lib/gsap";
import type { HomeReference } from "@/lib/data/freelancers";
import type { HomeSectionsCopy } from "@/lib/i18n/dictionaries/home-sections";
import { projectCategoryLabel, type ProjectCategory } from "@/lib/validations/project-category";
import { MOTION_OK, SectionTitle, initials, useReveal } from "@/components/home/section-kit";

/** Tile skins, in rotation. One accent: brand, its tint, ink and plain card. */
const SKINS = [
  "bg-brand text-brand-foreground [--by-line:oklch(1_0_0/0.2)]",
  "border border-border bg-card text-foreground [--by-line:var(--border)]",
  "bg-foreground text-background [--by-line:oklch(1_0_0/0.15)]",
  "bg-brand-muted text-foreground [--by-line:oklch(0.55_0.25_260/0.18)]",
] as const;

type Filter = ProjectCategory | "ALL";
type FlipState = ReturnType<typeof Flip.getState>;

/**
 * Reference projects from published profiles, filterable by category. Each
 * tile links to the freelancer who built it. Tiles are typographic until
 * reference images exist (needs Supabase Storage). Filtering re-flows the
 * grid with Flip so the eye can follow which tiles stayed.
 */
export function ReferenceGallery({
  copy,
  references,
}: Readonly<{ copy: HomeSectionsCopy["gallery"]; references: HomeReference[] }>) {
  const root = useRef<HTMLElement>(null);
  const flipState = useRef<FlipState | null>(null);
  const [filter, setFilter] = useState<Filter>("ALL");
  useReveal(root);

  const categories = useMemo(() => {
    const seen = new Set<ProjectCategory>();
    for (const r of references) if (r.category) seen.add(r.category);
    return [...seen];
  }, [references]);

  useGSAP(
    () => {
      const state = flipState.current;
      if (!state) return;
      flipState.current = null;
      Flip.from(state, {
        duration: 0.6,
        ease: "power3.inOut",
        absolute: true,
        nested: true,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.45 }),
        onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.92, duration: 0.35 }),
      });
    },
    { scope: root, dependencies: [filter] },
  );

  const choose = (next: Filter) => {
    if (next === filter) return;
    const motion = typeof window !== "undefined" && window.matchMedia(MOTION_OK).matches;
    if (motion && root.current) {
      flipState.current = Flip.getState(root.current.querySelectorAll("[data-tile]"));
    }
    setFilter(next);
  };

  const filters: { id: Filter; label: string }[] = [
    { id: "ALL", label: copy.all },
    ...categories.map((c) => ({ id: c, label: projectCategoryLabel(c) })),
  ];

  return (
    <section ref={root} aria-labelledby="referanslar" className="border-y border-border bg-card px-6 py-24 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionTitle id="referanslar" tag={copy.tag} title={copy.title} accent={copy.titleAccent} body={copy.body} />

        {references.length === 0 ? (
          <div data-reveal className="mx-auto mt-12 max-w-xl rounded-[1.75rem] border border-dashed border-border p-10 text-center">
            <p className="font-display text-xl font-bold">{copy.emptyTitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy.emptyBody}</p>
            <Link
              href="/register"
              className="mt-6 inline-flex h-12 items-center rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-transform active:scale-[0.98]"
            >
              {copy.emptyCta}
            </Link>
          </div>
        ) : (
          <>
            {filters.length > 2 ? (
              <div data-reveal role="group" aria-label={copy.tag} className="mt-10 flex flex-wrap justify-center gap-2">
                {filters.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={filter === f.id}
                    onClick={() => choose(f.id)}
                    className={
                      "h-10 rounded-full border px-4 text-sm font-semibold transition-colors " +
                      (filter === f.id
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-card text-foreground/80 hover:bg-muted")
                    }
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            ) : null}

            <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {references.map((r, i) => {
                const hidden = filter !== "ALL" && r.category !== filter;
                return (
                  <li key={r.key} data-tile data-flip-id={r.key} className={hidden ? "hidden" : undefined} data-reveal>
                    <Link
                      href={`/freelancerlar/${r.publicId}` as Route}
                      className={`group flex aspect-[4/5] flex-col justify-between rounded-3xl p-5 transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 ${SKINS[i % SKINS.length]}`}
                    >
                      {r.serviceLabel ? (
                        <span className="self-start rounded-full bg-[var(--by-line)] px-2.5 py-1 text-[11px] font-bold">
                          {r.serviceLabel}
                        </span>
                      ) : (
                        <span />
                      )}
                      <div>
                        <h3 className="font-display line-clamp-4 text-2xl leading-[1.12] font-bold tracking-tight">{r.title}</h3>
                        {r.year ? <p className="mt-1.5 text-sm opacity-70">{r.year}</p> : null}
                      </div>
                      <div className="flex items-center gap-2 border-t border-[var(--by-line)] pt-3 text-sm font-semibold">
                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--by-line)] text-[11px] font-bold">
                          {initials(r.freelancerName)}
                        </span>
                        <span className="truncate">{r.freelancerName}</span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        <div className="mt-10 text-center" data-reveal>
          <Link
            href={"/freelancerlar" as Route}
            className="inline-flex h-12 items-center rounded-full bg-foreground px-6 text-sm font-semibold text-background shadow-md transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
          >
            {copy.allFreelancers}
          </Link>
        </div>
      </div>
    </section>
  );
}
