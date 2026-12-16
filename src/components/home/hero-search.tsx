"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import type { Route } from "next";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronDown } from "lucide-react";

import { BriefForm } from "@/components/home/brief-form";
import type { HomeSectionsCopy } from "@/lib/i18n/dictionaries/home-sections";
import { PROJECT_CATEGORIES, PROJECT_CATEGORY_INFO, type ProjectCategory } from "@/lib/validations/project-category";
import { SERVICE_CATALOG, serviceCategory } from "@/lib/validations/services";

/** /freelancerlar with only the filters actually chosen; a service decides its own category. */
export function directoryHref(category: string, service: string): Route {
  const q = new URLSearchParams();
  const cat = serviceCategory(service) ?? category;
  if (cat) q.set("kategori", cat);
  if (service) q.set("hizmet", service);
  const s = q.toString();
  return (s ? `/freelancerlar?${s}` : "/freelancerlar") as Route;
}

function Field({ id, label, children }: Readonly<{ id: string; label: string; children: ReactNode }>) {
  return (
    <div className="relative flex min-w-0 flex-col justify-center rounded-2xl px-5 py-2.5 transition-colors focus-within:bg-muted/70 hover:bg-muted/50">
      <label htmlFor={id} className="text-left text-[11px] font-semibold text-muted-foreground">
        {label}
      </label>
      {children}
      <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
    </div>
  );
}

const selectClass =
  "hero-select w-full cursor-pointer appearance-none truncate bg-transparent pr-6 text-left text-[15px] font-semibold text-foreground outline-none";

/**
 * The hero's search bar (after ugcfe.vercel.app's): category, then a service
 * inside it, then "Find a freelancer". It is a plain GET form to
 * /freelancerlar, so it works before hydration; with JS it drops empty
 * filters from the address. Category shortcuts sit under it.
 */
export function HeroSearch({ copy }: Readonly<{ copy: HomeSectionsCopy["search"] }>) {
  const router = useRouter();
  const ids = useId();
  const [category, setCategory] = useState<ProjectCategory | "">("");
  const [service, setService] = useState("");
  const [tab, setTab] = useState<"brief" | "category">("brief");

  const groups = category
    ? [{ key: category, label: SERVICE_CATALOG[category].label, items: SERVICE_CATALOG[category].items }]
    : PROJECT_CATEGORIES.map((c) => ({ key: c, label: SERVICE_CATALOG[c].label, items: SERVICE_CATALOG[c].items }));

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    router.push(directoryHref(category, service));
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* Without JS the brief tab cannot work: show the plain GET category form instead. */}
      <noscript>
        <style>{"[data-nojs-hide]{display:none!important}[data-nojs-show]{display:grid!important}"}</style>
      </noscript>
      <div role="tablist" data-nojs-hide aria-label={copy.label} className="mb-3 flex justify-center gap-1">
        {(["brief", "category"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            id={`${ids}-tab-${t}`}
            aria-selected={tab === t}
            aria-controls={`${ids}-panel-${t}`}
            tabIndex={tab === t ? 0 : -1}
            onClick={() => setTab(t)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                const next = t === "brief" ? "category" : "brief";
                setTab(next);
                document.getElementById(`${ids}-tab-${next}`)?.focus();
              }
            }}
            className={
              tab === t
                ? "rounded-full bg-foreground px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap text-background sm:px-4 sm:text-sm"
                : "rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap text-muted-foreground hover:text-foreground sm:px-4 sm:text-sm"
            }
          >
            {copy.tabs[t]}
          </button>
        ))}
      </div>

      {tab === "brief" ? (
        <div role="tabpanel" data-nojs-hide id={`${ids}-panel-brief`} aria-labelledby={`${ids}-tab-brief`}>
          <BriefForm copy={copy.brief} />
        </div>
      ) : null}

      <form
        role="search"
        id={`${ids}-panel-category`}
        hidden={tab !== "category"}
        data-nojs-show
        aria-label={copy.label}
        action="/freelancerlar"
        method="get"
        onSubmit={onSubmit}
        className="grid grid-cols-1 gap-1 rounded-[1.75rem] border border-border bg-card p-2 text-left shadow-xl shadow-foreground/5 md:grid-cols-[1fr_1fr_auto] md:items-center"
      >
        <Field id={`${ids}-cat`} label={copy.category}>
          <select
            id={`${ids}-cat`}
            name="kategori"
            value={category}
            onChange={(e) => {
              const next = e.target.value as ProjectCategory | "";
              setCategory(next);
              // keep a chosen service only if it still belongs to the new category
              if (next && serviceCategory(service) !== next) setService("");
            }}
            className={selectClass}
          >
            <option value="">{copy.anyCategory}</option>
            {PROJECT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {PROJECT_CATEGORY_INFO[c].label}
              </option>
            ))}
          </select>
        </Field>

        <Field id={`${ids}-svc`} label={copy.service}>
          <select
            id={`${ids}-svc`}
            name="hizmet"
            value={service}
            onChange={(e) => {
              setService(e.target.value);
              const cat = serviceCategory(e.target.value);
              if (cat) setCategory(cat);
            }}
            className={selectClass}
          >
            <option value="">{copy.anyService}</option>
            {groups.map((g) =>
              category ? (
                g.items.map((i) => (
                  <option key={i.value} value={i.value}>
                    {i.label}
                  </option>
                ))
              ) : (
                <optgroup key={g.key} label={g.label}>
                  {g.items.map((i) => (
                    <option key={i.value} value={i.value}>
                      {i.label}
                    </option>
                  ))}
                </optgroup>
              ),
            )}
          </select>
        </Field>

        <button
          type="submit"
          className="mt-1 inline-flex h-14 items-center justify-center gap-2 rounded-[1.25rem] bg-foreground px-7 text-[15px] font-semibold whitespace-nowrap text-background shadow-md transition-transform hover:-translate-y-0.5 active:scale-[0.98] md:mt-0"
        >
          {copy.submit}
          <ArrowRight className="size-4" aria-hidden />
        </button>
      </form>

      <nav aria-label={copy.shortcuts} className="mt-5 flex flex-wrap justify-center gap-2">
        {PROJECT_CATEGORIES.map((c) => (
          <Link
            key={c}
            href={directoryHref(c, "")}
            className="inline-flex h-9 items-center rounded-full border border-border bg-card/80 px-4 text-[13px] font-medium text-foreground/80 transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            {PROJECT_CATEGORY_INFO[c].label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
