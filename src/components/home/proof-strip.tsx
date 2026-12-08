import { SERVICE_CATALOG } from "@/lib/validations/services";
import type { HomeSectionsCopy } from "@/lib/i18n/dictionaries/home-sections";

type Pill = { label: string; kind: "service" | "category" };

/** Every category label followed by its services: the band's content, once. */
const PILLS: Pill[] = Object.values(SERVICE_CATALOG).flatMap((group) => [
  { label: group.label, kind: "category" as const },
  ...group.items.map((i) => ({ label: i.label, kind: "service" as const })),
]);

/**
 * Right under the hero: the live directory size (only when there is one to
 * show) and one slow band of what can be hired here. It is the page's only
 * marquee; the loop is CSS (`.marquee-track`) so it keeps running on the
 * compositor while the rest of the page hydrates.
 */
export function ProofStrip({
  copy,
  freelancerCount,
  countIsExact,
  referenceCount,
}: Readonly<{
  copy: HomeSectionsCopy["proof"];
  freelancerCount: number;
  countIsExact: boolean;
  referenceCount: number | null;
}>) {
  const line =
    freelancerCount === 0
      ? null
      : countIsExact && referenceCount !== null
        ? copy.exact(freelancerCount, referenceCount)
        : copy.many(freelancerCount);

  const run = (hidden: boolean) =>
    PILLS.map((p) => (
      <span
        key={`${hidden ? "b" : "a"}-${p.kind}-${p.label}`}
        aria-hidden={hidden || undefined}
        className={
          "font-display inline-flex h-11 shrink-0 items-center rounded-full border px-5 text-base font-semibold whitespace-nowrap " +
          (p.kind === "category"
            ? "border-brand/20 bg-brand-muted text-brand"
            : "border-border bg-card text-foreground/80")
        }
      >
        {p.label}
      </span>
    ));

  return (
    <section aria-label={line ?? undefined} className="pt-4 pb-4">
      {line ? <p className="px-6 text-center text-sm text-muted-foreground md:text-base">{line}</p> : null}
      <div className="mt-6 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <div className="marquee-track flex w-max gap-3 pr-3 [animation-duration:60s] hover:[animation-play-state:paused]">
          {run(false)}
          {run(true)}
        </div>
      </div>
    </section>
  );
}
