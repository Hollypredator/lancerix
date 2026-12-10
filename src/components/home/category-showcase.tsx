"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { directoryHref } from "@/components/home/hero-search";
import { SectionTitle, useReveal } from "@/components/home/section-kit";
import type { HomeSectionsCopy } from "@/lib/i18n/dictionaries/home-sections";
import { PROJECT_CATEGORY_INFO, type ProjectCategory } from "@/lib/validations/project-category";
import { SERVICE_CATALOG } from "@/lib/validations/services";

/**
 * Photos made in Canva for this section (2026-12-09); no real people or brands.
 * A tile with image null shows a tinted panel instead until its photo is added
 * under public/home/.
 */
const TILES: readonly { category: ProjectCategory; image: string | null; span: string }[] = [
  { category: "SOFTWARE", image: "/home/cat-software.jpg", span: "md:col-span-5 md:row-span-2" },
  { category: "DESIGN", image: "/home/cat-design.jpg", span: "md:col-span-3" },
  { category: "VIDEO", image: "/home/cat-video.jpg", span: "md:col-span-3" },
  { category: "BUSINESS", image: null, span: "md:col-span-4" },
  { category: "CONTENT", image: "/home/cat-content.jpg", span: "md:col-span-4" },
  { category: "MARKETING", image: "/home/cat-marketing.jpg", span: "md:col-span-5" },
  { category: "OTHER", image: "/home/cat-other.jpg", span: "md:col-span-3" },
];

/**
 * Seven categories as a photo bento, each a door into the filtered directory.
 * The first five services of the big tile of each category show what "Yazılım" etc. means.
 */
export function CategoryShowcase({ copy }: Readonly<{ copy: HomeSectionsCopy["categories"] }>) {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section ref={root} aria-labelledby="kategoriler" className="px-6 py-24 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionTitle id="kategoriler" title={copy.title} accent={copy.titleAccent} body={copy.body} />

        <ul className="mt-14 grid grid-cols-1 gap-4 md:auto-rows-[16.5rem] md:grid-cols-8">
          {TILES.map(({ category, image, span }, i) => {
            const big = i === 0;
            return (
              <li key={category} data-reveal className={span}>
                <Link
                  href={directoryHref(category, "")}
                  className="group relative flex h-full min-h-[17rem] flex-col md:min-h-0 justify-end overflow-hidden rounded-[1.75rem] border border-border bg-foreground text-white"
                >
                  {image ? (
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes={big ? "(min-width: 768px) 60vw, 100vw" : "(min-width: 768px) 36vw, 100vw"}
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-[radial-gradient(28rem_18rem_at_85%_0%,oklch(0.55_0.25_260/0.55),transparent_70%)] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-950/35 to-transparent" />
                  <div className="relative p-6 md:p-7">
                    <h3 className={`font-display font-bold tracking-tight ${big ? "text-3xl" : "text-xl"}`}>
                      {PROJECT_CATEGORY_INFO[category].label}
                    </h3>
                    <p className={`mt-1.5 text-white/80 ${big ? "max-w-[40ch] text-base" : "text-sm"}`}>{copy.blurbs[category]}</p>
                    {big ? (
                      <ul className="mt-4 flex flex-wrap gap-1.5">
                        {SERVICE_CATALOG[category].items.slice(0, 5).map((s) => (
                          <li key={s.value} className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                            {s.label}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold">
                      {copy.browse}
                      <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
