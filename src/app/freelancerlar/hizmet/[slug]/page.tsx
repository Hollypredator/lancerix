import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

import { FeaturedHeading } from "@/components/featured-heading";
import { FreelancerCard } from "@/components/freelancer-card";
import { getDirectory, getFeaturedFreelancers } from "@/lib/data/freelancers";
import {
  MIN_INDEXABLE_PROFILES,
  serviceFromSlug,
  servicePath,
  startingPriceRange,
} from "@/lib/directory/service-pages";
import { formatKurus } from "@/lib/escrow/money";
import { socialMetadata } from "@/lib/seo";
import { PROJECT_CATEGORY_INFO } from "@/lib/validations/project-category";
import { SERVICE_CATALOG } from "@/lib/validations/services";

export const revalidate = 60;

type Props = Readonly<{
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sayfa?: string }>;
}>;

function parsePage(value: string | undefined): number {
  return Math.min(Math.max(Number.parseInt(value ?? "1", 10) || 1, 1), 200);
}

/** One read per request, shared by generateMetadata and the page. */
const loadPage = cache((service: string, page: number) => getDirectory(null, page, service));

function pageHref(value: string, page: number): Route {
  return (page > 1 ? `${servicePath(value)}?sayfa=${page}` : servicePath(value)) as Route;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const svc = serviceFromSlug((await params).slug);
  if (!svc) return {};
  const page = parsePage((await searchParams).sayfa);
  const { items } = await loadPage(svc.value, page);
  const title = `${svc.label} freelancer'ları - Lancerix`;
  const description = `${svc.label} yapan freelancer'ların referans projelerine bak, birini seç ve doğrudan ona teklif iste. Aracı yok, komisyon yok.`;
  return {
    title,
    description,
    alternates: { canonical: pageHref(svc.value, page) },
    // Too few profiles is thin content: keep the page reachable, not indexed.
    // (A non-empty page 2+ implies a full first page.)
    ...(items.length < (page > 1 ? 1 : MIN_INDEXABLE_PROFILES) ? { robots: { index: false, follow: true } } : {}),
    ...socialMetadata({ title, description, path: servicePath(svc.value) }),
  };
}

export default async function ServicePage({ params, searchParams }: Props) {
  const svc = serviceFromSlug((await params).slug);
  if (!svc) notFound();
  const page = parsePage((await searchParams).sayfa);
  const [{ items, hasMore }, featured] = await Promise.all([
    loadPage(svc.value, page),
    page === 1 ? getFeaturedFreelancers(null, 6, svc.value) : Promise.resolve([]),
  ]);
  const range = page === 1 ? startingPriceRange(items.map((f) => f.startingPriceKurus)) : null;
  const category = PROJECT_CATEGORY_INFO[svc.category];
  const siblings = SERVICE_CATALOG[svc.category].items.filter((i) => i.value !== svc.value);

  return (
    <div className="flex flex-col gap-8">
      <nav aria-label="Konum" className="flex flex-wrap gap-1 text-xs text-zinc-500 dark:text-zinc-400">
        <Link href="/freelancerlar" className="hover:text-zinc-900 dark:hover:text-zinc-100">
          Freelancer&apos;lar
        </Link>
        <span aria-hidden>/</span>
        <Link
          href={`/freelancerlar?kategori=${svc.category}` as Route}
          className="hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          {category.label}
        </Link>
        <span aria-hidden>/</span>
        <span className="text-zinc-700 dark:text-zinc-300">{svc.label}</span>
      </nav>

      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {svc.label} freelancer&apos;ları
        </h1>
        <p className="max-w-[65ch] text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {svc.label} işin için ajans değil, işi bizzat yapan kişiyi bul. Referans projelerine bak,
          birini seç, doğrudan ona teklif iste. Fiyatı ve kapsamı aranızda konuşursunuz; Lancerix
          komisyon almaz.
        </p>
        {range ? (
          <p className="text-sm text-zinc-700 dark:text-zinc-300">
            Bu sayfada fiyat yazan {range.count} freelancer&apos;ın başlangıç fiyatı:{" "}
            <span className="font-semibold">
              {range.min === range.max
                ? formatKurus(range.min)
                : `${formatKurus(range.min)} - ${formatKurus(range.max)}`}
            </span>
            . Kesin fiyat teklifte belli olur.
          </p>
        ) : null}
      </header>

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
          {svc.label} yapan bir freelancer henüz profilini yayına almadı. Bu işi yapıyorsan{" "}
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

      <div className="flex justify-between text-sm">
        {page > 1 ? (
          <Link href={pageHref(svc.value, page - 1)} className="font-semibold text-brand">
            &larr; Önceki
          </Link>
        ) : (
          <span />
        )}
        {hasMore ? (
          <Link href={pageHref(svc.value, page + 1)} className="font-semibold text-brand">
            Sonraki &rarr;
          </Link>
        ) : null}
      </div>

      <section className="grid gap-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-900">
        {[
          ["1. Profilleri incele", "Her freelancer'ın daha önce yaptığı işler profilinde. Beğendiğin işi yapanı seç."],
          ["2. Teklif iste", "İşini birkaç cümleyle anlat. Talebin yalnızca seçtiğin kişiye gider, ihaleye çıkmaz."],
          ["3. Anlaşın", "Fiyat ve teslim tarihi teklifte netleşir, sözleşmeyi Lancerix'te imzalarsınız. Ödeme aranızda."],
        ].map(([title, body]) => (
          <div key={title} className="flex flex-col gap-1">
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">{title}</h2>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{body}</p>
          </div>
        ))}
      </section>

      {siblings.length > 0 ? (
        <nav aria-label={`Diğer ${category.label} hizmetleri`} className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            Diğer {category.label} hizmetleri
          </h2>
          <ul className="flex flex-wrap gap-2">
            {siblings.map((s) => (
              <li key={s.value}>
                <Link
                  href={servicePath(s.value) as Route}
                  className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                >
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        Liste önce Pro üyeleri, sonra en yeni profilleri gösterir; sıra bir kalite puanı değildir.{" "}
        <Link href="/freelancerlar/siralama-politikasi" className="underline underline-offset-4">
          Sıralama politikası
        </Link>
      </p>
    </div>
  );
}
