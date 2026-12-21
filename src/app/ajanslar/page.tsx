import type { Metadata, Route } from "next";
import Link from "next/link";

import { DirectoryTabs } from "@/components/directory-tabs";
import { FeaturedHeading } from "@/components/featured-heading";
import { FreelancerCard } from "@/components/freelancer-card";
import { getDirectory, getFeaturedFreelancers } from "@/lib/data/freelancers";
import { socialMetadata } from "@/lib/seo";
import {
  PROJECT_CATEGORIES,
  PROJECT_CATEGORY_INFO,
  type ProjectCategory,
} from "@/lib/validations/project-category";

export const revalidate = 60;

const TITLE = "Ajanslar - Lancerix";
const DESCRIPTION =
  "Ajansların yaptığı işlere bak, projene uygun ekibi seç ve doğrudan teklif iste.";

export async function generateMetadata(): Promise<Metadata> {
  const { items } = await getDirectory(null, 1, null, true);
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/ajanslar" },
    // Not indexed until the first agency is listed.
    ...(items.length === 0 ? { robots: { index: false, follow: true } } : {}),
    ...socialMetadata({ title: TITLE, description: DESCRIPTION }),
  };
}

function href(category: ProjectCategory | null, page: number): Route {
  const q = new URLSearchParams();
  if (category) q.set("kategori", category);
  if (page > 1) q.set("sayfa", String(page));
  const s = q.toString();
  return (s ? `/ajanslar?${s}` : "/ajanslar") as Route;
}

export default async function AgencyDirectoryPage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ kategori?: string; sayfa?: string }> }>) {
  const sp = await searchParams;
  const category = (PROJECT_CATEGORIES as readonly string[]).includes(sp.kategori ?? "")
    ? (sp.kategori as ProjectCategory)
    : null;
  const page = Math.min(Math.max(Number.parseInt(sp.sayfa ?? "1", 10) || 1, 1), 200);
  const [{ items, hasMore }, featured] = await Promise.all([
    getDirectory(category, page, null, true),
    page === 1 ? getFeaturedFreelancers(category, 6, null, true) : Promise.resolve([]),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <DirectoryTabs active="/ajanslar" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">Ajanslar</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Birden fazla uzmanlık gereken işler için. Yaptıkları işlere bak, doğrudan teklif iste.
          </p>
        </div>
        <Link href={"/register?tip=ajans" as Route} className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground">
          Ajansını ekle
        </Link>
      </div>

      <nav aria-label="Kategoriler" className="flex flex-wrap gap-2">
        {[null, ...PROJECT_CATEGORIES].map((c) => (
          <Link
            key={c ?? "all"}
            href={href(c, 1)}
            aria-current={c === category ? "page" : undefined}
            className={
              c === category
                ? "rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-brand-foreground"
                : "rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
            }
          >
            {c ? PROJECT_CATEGORY_INFO[c].label : "Tümü"}
          </Link>
        ))}
      </nav>

      {featured.length > 0 ? (
        <section aria-label="Öne çıkanlar" className="flex flex-col gap-3">
          <FeaturedHeading />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((f) => (
              <FreelancerCard key={f.publicId} f={f} agency />
            ))}
          </ul>
        </section>
      ) : null}

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700">
          {category ? "Bu kategoride" : "Burada"} henüz ajans yok. Ajansın varsa{" "}
          <Link href={"/register?tip=ajans" as Route} className="font-semibold text-brand underline underline-offset-4">
            ajans hesabı aç
          </Link>
          , portföyünü ekle ve yayına al.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((f) => (
            <FreelancerCard key={f.publicId} f={f} agency />
          ))}
        </ul>
      )}

      <div className="flex justify-between text-sm">
        {page > 1 ? (
          <Link href={href(category, page - 1)} className="font-semibold text-brand">&larr; Önceki</Link>
        ) : (
          <span />
        )}
        {hasMore ? (
          <Link href={href(category, page + 1)} className="font-semibold text-brand">Sonraki &rarr;</Link>
        ) : null}
      </div>
    </div>
  );
}
