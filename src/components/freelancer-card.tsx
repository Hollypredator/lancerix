import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";

import { formatKurus } from "@/lib/escrow/money";
import { WithFoundingMark } from "@/components/founding-badge";
import { FreelancerAvatar } from "@/components/freelancer-avatar";
import type { DirectoryFreelancer } from "@/lib/data/freelancers";
import { mediaUrl } from "@/lib/profile-media";
import { SERVICE_CATALOG } from "@/lib/validations/services";

const SERVICE_LABEL = new Map<string, string>(
  Object.values(SERVICE_CATALOG).flatMap((c) =>
    c.items.map((i) => [i.value, i.label] as const),
  ),
);

/** One freelancer in the directory grid. Shared by /freelancerlar and the homepage. */
export function FreelancerCard({
  f,
  proLabel = "Pro",
  featuredLabel = "Öne çıkan",
  referencesLabel = "referans projesi",
  doneLabel = "tamamlanan iş",
  hrefPrefix = "",
  fromLabel = "başlangıç",
  similarWork = null,
  agency = false,
}: Readonly<{
  /** An agency card: the founding badge reads "Founding Agency". */
  agency?: boolean;
  f: DirectoryFreelancer;
  /** "Projeni anlat": the reference most like the brief, shown as "Benzer iş". */
  similarWork?: string | null;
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
  const covers = f.previewReferences.flatMap((r) => {
    const src = mediaUrl(r.image_path);
    return src ? [{ src, title: r.title }] : [];
  });

  return (
    <li className="min-w-0">
      <Link
        href={`${hrefPrefix}/freelancerlar/${f.publicId}` as Route}
        className={
          "glass flex h-full flex-col gap-4 rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:shadow-md " +
          (f.featured ? "ring-1 ring-brand/40" : "")
        }
      >
        <div className="flex items-center gap-3">
          <WithFoundingMark founding={f.foundingNumber !== null} size={44} agency={agency}>
            <FreelancerAvatar name={f.fullName} path={f.avatarPath} size={44} />
          </WithFoundingMark>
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
              <li
                key={s}
                className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-muted-foreground"
              >
                {s}
              </li>
            ))}
          </ul>
        ) : null}

        {similarWork ? (
          <p className="text-xs text-foreground">
            <span className="font-semibold">Benzer iş:</span> {similarWork}
          </p>
        ) : null}

        {covers.length > 0 ? (
          <div className="grid grid-cols-3 gap-1.5">
            {covers.map((c) => (
              <div
                key={c.src}
                className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted"
              >
                <Image
                  src={c.src}
                  alt={c.title}
                  fill
                  sizes="(min-width: 1024px) 120px, 30vw"
                  className="object-cover object-top"
                />
              </div>
            ))}
          </div>
        ) : null}

        {f.previewReferences.length > 0 ? (
          <ul className="flex flex-col gap-1 text-xs text-foreground/90">
            {f.previewReferences.map((r) => (
              <li
                key={r.title}
                className="truncate border-l-2 border-brand/40 pl-2"
              >
                {r.showcase_service ? (
                  <span aria-label="Vitrin işi" className="text-amber-500">
                    ★{" "}
                  </span>
                ) : null}
                {r.title}
                {r.year ? (
                  <span className="text-muted-foreground">, {r.year}</span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-1 text-xs text-muted-foreground">
          <span>
            {f.referenceCount} {referencesLabel}
            {f.completedContracts > 0
              ? `, ${f.completedContracts} ${doneLabel}`
              : ""}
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
