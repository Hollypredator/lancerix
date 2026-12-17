import type { Metadata } from "next";
import type { Route } from "next";
import Link from "next/link";

import { DirectoryTabs } from "@/components/directory-tabs";
import { FeaturedHeading } from "@/components/featured-heading";
import { FreelancerCard } from "@/components/freelancer-card";
import { getDirectory, getFeaturedFreelancers } from "@/lib/data/freelancers";
import { servicePath } from "@/lib/directory/service-pages";
import { socialMetadata } from "@/lib/seo";
import {
  PROJECT_CATEGORIES,
  PROJECT_CATEGORY_INFO,
  type ProjectCategory,
} from "@/lib/validations/project-category";
import { SERVICE_CATALOG, SERVICE_LABEL, serviceCategory } from "@/lib/validations/services";

export const revalidate = 60;

const TITLE = "Freelancer bul: referanslarına bak, teklif iste | Lancerix";
const DESCRIPTION =
  "Freelancer'ların referans projelerine bak, işine uygun olanı seç ve teklif iste.";

type SearchParams = { kategori?: string; hizmet?: string; sayfa?: string };

/**
 * A ?hizmet= filter shows the same people as that service's landing page
 * (/freelancerlar/hizmet/<slug>), so it points search engines there instead
 * of competing with it.
 */
export async function generateMetadata({
  searchParams,
}: Readonly<{ searchParams: Promise<SearchParams> }>): Promise<Metadata> {
  const sp = await searchParams;
  const service = serviceCategory(sp.hizmet) ? (sp.hizmet ?? null) : null;
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: service ? servicePath(service) : "/freelancerlar" },
    ...socialMetadata({ title: TITLE, description: DESCRIPTION }),
  };
}

function parseCategory(value: string | undefined): ProjectCategory | null {
  return (PROJECT_CATEGORIES as readonly string[]).includes(value ?? "")
    ? (value as ProjectCategory)
    : null;
}

function href(category: ProjectCategory | null, page: number, service: string | null = null): Route {
  const q = new URLSearchParams();
  if (category) q.set("kategori", category);
  if (service) q.set("hizmet", service);
  if (page > 1) q.set("sayfa", String(page));
  const s = q.toString();
  return (s ? `/freelancerlar?${s}` : "/freelancerlar") as Route;
}

export default async function DirectoryPage({
  searchParams,
}: Readonly<{ searchParams: Promise<SearchParams> }>) {
  const sp = await searchParams;
  // A known service (the homepage search sends one) decides the category too,
  // so ?hizmet=logo_tasarim alone lands on Tasarım with Logo selected.
  const serviceCat = serviceCategory(sp.hizmet);
  const service = serviceCat ? (sp.hizmet ?? null) : null;
  const category = serviceCat ?? parseCategory(sp.kategori);
  const page = Math.min(Math.max(Number.parseInt(sp.sayfa ?? "1", 10) || 1, 1), 200);
  const [{ items, hasMore }, featured] = await Promise.all([
    getDirectory(category, page, service),
    page === 1 ? getFeaturedFreelancers(category, 6, service) : Promise.resolve([]),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <DirectoryTabs active="/freelancerlar" />
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Freelancer&apos;lar
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Referans projelerine bak, işine uygun olanı seç, doğrudan ona teklif iste.
        </p>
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

      {category ? (
        <nav aria-label="Hizmetler" className="-mt-4 flex flex-wrap gap-2">
          {[null, ...SERVICE_CATALOG[category].items.map((i) => i.value)].map((v) => (
            <Link
              key={v ?? "all"}
              href={v ? (servicePath(v) as Route) : href(category, 1)}
              aria-current={v === service ? "page" : undefined}
              className={
                v === service
                  ? "rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background"
                  : "rounded-full px-3 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900"
              }
            >
              {v ? SERVICE_LABEL[v] : `Tüm ${PROJECT_CATEGORY_INFO[category].label}`}
            </Link>
          ))}
        </nav>
      ) : null}

      {featured.length > 0 ? (
        <section aria-label="Öne çıkanlar" className="flex flex-col gap-3">
          <FeaturedHeading />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((f) => (
              <FreelancerCard key={f.publicId} f={f} />
            ))}
          </ul>
        </section>
      ) : null}

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700">
          {service ? "Bu hizmette" : "Bu kategoride"} henüz profil yok. Freelancer isen{" "}
          <Link href="/register" className="font-semibold text-brand underline underline-offset-4">
            profilini ilk sen aç
          </Link>
          .
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((f) => (
            <FreelancerCard key={f.publicId} f={f} />
          ))}
        </ul>
      )}

      {service ? (
        <p className="-mt-2 text-sm">
          <Link href={servicePath(service) as Route} className="font-medium text-brand underline-offset-4 hover:underline">
            {SERVICE_LABEL[service]} freelancer&apos;ları sayfası &rarr;
          </Link>
        </p>
      ) : null}

      <div className="flex justify-between text-sm">
        {page > 1 ? (
          <Link href={href(category, page - 1, service)} className="font-semibold text-brand">
            &larr; Önceki
          </Link>
        ) : (
          <span />
        )}
        {hasMore ? (
          <Link href={href(category, page + 1, service)} className="font-semibold text-brand">
            Sonraki &rarr;
          </Link>
        ) : null}
      </div>
    </div>
  );
}
