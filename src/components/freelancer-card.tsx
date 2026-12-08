import type { Route } from "next";
import Link from "next/link";

import { formatKurus } from "@/lib/escrow/money";
import type { DirectoryFreelancer } from "@/lib/data/freelancers";
import { SERVICE_CATALOG } from "@/lib/validations/services";

const SERVICE_LABEL = new Map<string, string>(
  Object.values(SERVICE_CATALOG).flatMap((c) => c.items.map((i) => [i.value, i.label] as const)),
);

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toLocaleUpperCase("tr-TR"))
    .join("");
}

/** One freelancer in the directory grid. Shared by /freelancerlar and the homepage. */
export function FreelancerCard({
  f,
  proLabel = "Pro",
  featuredLabel = "Öne çıkan",
  referencesLabel = "referans projesi",
  doneLabel = "tamamlanan iş",
  hrefPrefix = "",
  fromLabel = "başlangıç",
}: Readonly<{
  f: DirectoryFreelancer;
  proLabel?: string;
  featuredLabel?: string;
  referencesLabel?: string;
  doneLabel?: string;
  hrefPrefix?: string;
  fromLabel?: string;
}>) {
  const services = f.services
    .map((s) => SERVICE_LABEL.get(s))
    .filter((s): s is string => Boolean(s))
    .slice(0, 3);

  return (
    <li>
      <Link
        href={`${hrefPrefix}/freelancerlar/${f.publicId}` as Route}
        className={
          "glass flex h-full flex-col gap-4 rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:shadow-md " +
          (f.featured ? "ring-1 ring-brand/40" : "")
        }
      >
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="bg-brand/10 text-brand flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-bold"
          >
            {initials(f.fullName)}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <span className="truncate">{f.fullName}</span>
              {f.isPro ? (
                <span className="bg-foreground text-background rounded px-1.5 py-0.5 text-[10px] font-semibold">
                  {proLabel}
                </span>
              ) : null}
            </div>
            <div className="truncate text-xs text-muted-foreground">
              {[f.headline, f.location].filter(Boolean).join(", ")}
            </div>
          </div>
        </div>

        {services.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5">
            {services.map((s) => (
              <li key={s} className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-muted-foreground">
                {s}
              </li>
            ))}
          </ul>
        ) : null}

        {f.previewReferences.length > 0 ? (
          <ul className="flex flex-col gap-1 text-xs text-foreground/90">
            {f.previewReferences.map((r) => (
              <li key={r.title} className="truncate border-l-2 border-brand/40 pl-2">
                {r.title}
                {r.year ? <span className="text-muted-foreground">, {r.year}</span> : null}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto flex items-center justify-between pt-1 text-xs text-muted-foreground">
          <span>
            {f.referenceCount} {referencesLabel}
            {f.completedContracts > 0 ? `, ${f.completedContracts} ${doneLabel}` : ""}
          </span>
          {f.startingPriceKurus ? (
            <span className="tnum font-semibold text-foreground">
              {formatKurus(f.startingPriceKurus)} {fromLabel}
            </span>
          ) : null}
          {f.featured ? (
            <span className="bg-brand/10 text-brand rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
              {featuredLabel}
            </span>
          ) : null}
        </div>
      </Link>
    </li>
  );
}
