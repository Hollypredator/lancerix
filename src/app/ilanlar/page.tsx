import type { Metadata } from "next";
import type { Route } from "next";
import Link from "next/link";

import { getFeaturedListings, getPublicListings, type PublicListing } from "@/lib/data/listings";
import { formatKurus } from "@/lib/escrow/money";
import { socialMetadata } from "@/lib/seo";
import {
  PROJECT_CATEGORIES,
  PROJECT_CATEGORY_INFO,
  type ProjectCategory,
} from "@/lib/validations/project-category";

export const revalidate = 60;

const TITLE = "Freelancer hizmet ilanları — Lancerix";
const DESCRIPTION =
  "Sabit kapsamlı freelancer hizmetlerini filtrele, seç, teklif iste. Sözleşme ilan paketinden dakikalar içinde hazırlanır.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  ...socialMetadata({ title: TITLE, description: DESCRIPTION }),
};

function parseCategory(value: string | undefined): ProjectCategory | null {
  return (PROJECT_CATEGORIES as readonly string[]).includes(value ?? "")
    ? (value as ProjectCategory)
    : null;
}

function href(category: ProjectCategory | null, page: number): Route {
  const q = new URLSearchParams();
  if (category) q.set("kategori", category);
  if (page > 1) q.set("sayfa", String(page));
  const s = q.toString();
  return (s ? `/ilanlar?${s}` : "/ilanlar") as Route;
}

function ListingCard({ l, featured = false }: Readonly<{ l: PublicListing; featured?: boolean }>) {
  return (
    <li>
      <Link
        href={`/ilanlar/${l.id}`}
        className={
          "flex h-full flex-col gap-3 rounded-2xl border bg-white p-5 transition-colors hover:border-zinc-400 dark:bg-zinc-900 " +
          (featured ? "border-brand/50 dark:border-brand/50" : "border-zinc-200 dark:border-zinc-800")
        }
      >
        <span className="flex items-center justify-between text-xs font-medium text-zinc-500">
          {PROJECT_CATEGORY_INFO[l.category as ProjectCategory]?.label ?? l.category}
          {featured ? (
            <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand">
              Öne çıkan
            </span>
          ) : null}
        </span>
        <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">{l.title}</h2>
        <p className="line-clamp-3 text-sm text-zinc-600 dark:text-zinc-400">{l.description}</p>
        <div className="mt-auto flex items-end justify-between pt-2">
          <div className="text-xs text-zinc-500">
            <div className="font-medium text-zinc-800 dark:text-zinc-200">
              {l.freelancerName}
              {l.freelancerIsPro ? (
                <span className="ml-1.5 rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                  Pro
                </span>
              ) : null}
            </div>
            <div>
              {l.completedContracts > 0 ? `${l.completedContracts} tamamlanan iş` : "Yeni"}
              {" · "}
              {l.deliveryDays} gün
            </div>
          </div>
          <div className="text-right text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            {formatKurus(l.priceKurus)}
          </div>
        </div>
      </Link>
    </li>
  );
}

export default async function ListingsPage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ kategori?: string; sayfa?: string }> }>) {
  const sp = await searchParams;
  const category = parseCategory(sp.kategori);
  const page = Math.min(Math.max(Number.parseInt(sp.sayfa ?? "1", 10) || 1, 1), 200);
  const [{ items, hasMore }, featured] = await Promise.all([
    getPublicListings(category, page),
    page === 1 ? getFeaturedListings(category) : Promise.resolve([] as PublicListing[]),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Freelancer hizmetleri
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Sabit kapsam, sabit fiyat, net teslim süresi. Seç, teklif iste, sözleşmeyi birlikte imzalayın.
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

      {featured.length > 0 ? (
        <section aria-label="Öne çıkan ilanlar" className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Öne çıkan ilanlar</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((l) => (
              <ListingCard key={l.id} l={l} featured />
            ))}
          </ul>
        </section>
      ) : null}

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700">
          Bu kategoride henüz ilan yok. Freelancer isen{" "}
          <Link href="/register" className="font-semibold text-brand underline underline-offset-4">
            ilk ilanı sen aç
          </Link>
          .
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((l) => (
            <ListingCard key={l.id} l={l} />
          ))}
        </ul>
      )}

      <div className="flex justify-between text-sm">
        {page > 1 ? (
          <Link href={href(category, page - 1)} className="font-semibold text-brand">
            ← Önceki
          </Link>
        ) : (
          <span />
        )}
        {hasMore ? (
          <Link href={href(category, page + 1)} className="font-semibold text-brand">
            Sonraki →
          </Link>
        ) : null}
      </div>
    </div>
  );
}
