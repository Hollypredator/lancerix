import {
  PROJECT_CATEGORIES,
  projectCategoryLabel,
} from "@/lib/validations/project-category";

/**
 * One slow band of the categories listings can be published in. The track is
 * the list doubled and `.marquee-track` (globals.css) slides it exactly -50%,
 * so it loops with no seam. The second copy is aria-hidden: screen readers
 * get the list once. It is the page's only marquee, on purpose.
 */
export function CategoryMarquee() {
  const labels = PROJECT_CATEGORIES.map(projectCategoryLabel);
  const run = (hidden: boolean) =>
    labels.map((label) => (
      <span
        key={`${hidden ? "b" : "a"}-${label}`}
        aria-hidden={hidden || undefined}
        className="font-display flex shrink-0 items-center gap-10 pr-10 text-5xl font-extrabold tracking-tight text-foreground/90 md:text-7xl"
      >
        {label}
        <span className="bg-brand size-3 rounded-full md:size-4" aria-hidden />
      </span>
    ));

  return (
    <section
      aria-label="Kategoriler"
      className="overflow-hidden border-y border-border/60 py-8 md:py-10"
    >
      <div className="marquee-track flex w-max">
        {run(false)}
        {run(true)}
      </div>
    </section>
  );
}
