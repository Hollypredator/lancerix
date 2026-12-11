"use client";

import { useMemo, useRef, useState } from "react";
import type { Route } from "next";
import Image from "next/image";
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

/** Tiles shown before "show more". */
const PAGE = 12;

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
  const listRef = useRef<HTMLUListElement>(null);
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

      // Flip pulls the tiles out of flow while they move, which collapses the
      // grid and lets the next section ride up over it. Hold the grid at its
      // old height and ease it to the new one in step with the tiles.
      const list = listRef.current;
      let heightTween: gsap.core.Tween | null = null;
      if (list) {
        const from = list.offsetHeight;
        list.style.height = "auto";
        const to = list.offsetHeight;
        list.style.height = `${from}px`;
        heightTween = gsap.to(list, {
          height: to,
          duration: 0.6,
          ease: "power3.inOut",
          onComplete: () => {
            list.style.height = "";
          },
        });
      }

      Flip.from(state, {
        duration: 0.6,
        ease: "power3.inOut",
        absolute: true,
        nested: true,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.45 }),
        onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.92, duration: 0.35 }),
      });
      return () => {
        heightTween?.kill();
        if (list) list.style.height = "";
      };
    },
    { scope: root, dependencies: [filter] },
  );

  // The first PAGE tiles of the active filter are shown; "show more" adds a page.
  const [shown, setShown] = useState(PAGE);
  const matching = useMemo(
    () => references.filter((r) => filter === "ALL" || r.category === filter),
    [references, filter],
  );
  const visibleKeys = useMemo(
    () => new Set(matching.slice(0, shown).map((r) => r.key)),
    [matching, shown],
  );

  const choose = (next: Filter) => {
    if (next === filter) return;
    const motion = typeof window !== "undefined" && window.matchMedia(MOTION_OK).matches;
    if (motion && root.current) {
      flipState.current = Flip.getState(root.current.querySelectorAll("[data-tile]"));
    }
    setShown(PAGE);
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

            <ul ref={listRef} className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {references.map((r, i) => {
                const hidden =
                  (filter !== "ALL" && r.category !== filter) ||
                  !visibleKeys.has(r.key);
                // A project image replaces the colour skin; the text sits on a
                // dark gradient so it stays readable on any picture.
                const skin = r.imageUrl
                  ? "bg-zinc-950 text-white [--by-line:oklch(1_0_0/0.25)]"
                  : SKINS[i % SKINS.length];
                return (
                  <li key={r.key} data-tile data-flip-id={r.key} className={hidden ? "hidden" : undefined} data-reveal>
                    <Link
                      href={`/freelancerlar/${r.publicId}` as Route}
                      className={`group relative isolate flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-3xl p-5 transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 ${skin}`}
                    >
                      {r.imageUrl ? (
                        <>
                          <Image
                            src={r.imageUrl}
                            alt=""
                            fill
                            sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 100vw"
                            className="-z-20 object-cover object-top transition-transform duration-700 group-hover:scale-105"
                          />
                          <span
                            aria-hidden
                            className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/25 to-black/50"
                          />
                        </>
                      ) : null}
                      {r.serviceLabel ? (
                        <span className="self-start rounded-full bg-[var(--by-line)] px-2.5 py-1 text-[11px] font-bold backdrop-blur-sm">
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
                        {r.avatarUrl ? (
                          <Image
                            src={r.avatarUrl}
                            alt=""
                            width={28}
                            height={28}
                            className="size-7 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--by-line)] text-[11px] font-bold">
                            {initials(r.freelancerName)}
                          </span>
                        )}
                        <span className="truncate">{r.freelancerName}</span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>

            {matching.length > shown ? (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setShown((n) => n + PAGE)}
                  className="inline-flex h-11 items-center rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  {copy.showMore}
                </button>
              </div>
            ) : null}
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
