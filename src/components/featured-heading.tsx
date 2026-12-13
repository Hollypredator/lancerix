import Link from "next/link";

/**
 * Heading of the paid "Öne çıkanlar" strip. The disclosure is part of the
 * heading on purpose: a paid slot shown without saying so reads as an
 * editorial pick, which it is not (see /freelancerlar/siralama-politikasi).
 */
export function FeaturedHeading() {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
        Öne çıkanlar{" "}
        <span className="font-normal text-zinc-500 dark:text-zinc-400">· ücretli öne çıkarma</span>
      </h2>
      <Link
        href="/freelancerlar/siralama-politikasi"
        className="text-xs font-medium text-zinc-500 underline-offset-4 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        Sıralama nasıl çalışır?
      </Link>
    </div>
  );
}
