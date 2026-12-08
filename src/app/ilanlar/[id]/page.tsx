import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ListingRequestForm } from "@/app/ilanlar/request-form";
import { optionalSession } from "@/lib/auth/session";
import { getPublicListing } from "@/lib/data/listings";
import { formatKurus } from "@/lib/escrow/money";
import { socialMetadata } from "@/lib/seo";
import { PROJECT_CATEGORY_INFO, type ProjectCategory } from "@/lib/validations/project-category";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>): Promise<Metadata> {
  const { id } = await params;
  const l = await getPublicListing(id);
  if (!l) return { title: "İlan bulunamadı — Lancerix" };
  const title = `${l.title} — ${l.freelancerName} | Lancerix`;
  const description = l.description.slice(0, 155);
  return { title, description, ...socialMetadata({ title, description }) };
}

export default async function ListingPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  const l = await getPublicListing(id);
  if (!l) notFound();
  const session = await optionalSession();
  const category = PROJECT_CATEGORY_INFO[l.category as ProjectCategory]?.label ?? l.category;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <article className="flex flex-col gap-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div>
          <Link href="/ilanlar" className="text-xs font-semibold text-brand">
            ← Tüm ilanlar
          </Link>
          <p className="mt-3 text-xs font-medium text-zinc-500">{category}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {l.title}
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            <Link href={`/profile/${l.freelancerPublicId}`} className="font-medium underline underline-offset-4">
              {l.freelancerName}
            </Link>
            {l.freelancerIsPro ? (
              <span className="ml-1.5 rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                Pro
              </span>
            ) : null}
            {l.freelancerHeadline ? ` · ${l.freelancerHeadline}` : ""}
            {" · "}
            {l.completedContracts > 0 ? `${l.completedContracts} tamamlanan iş` : "Yeni freelancer"}
          </p>
        </div>

        <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
          {l.description}
        </p>

        {l.includes.length > 0 ? (
          <section>
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">Pakete dahil</h2>
            <ul className="mt-2 list-disc pl-5 text-sm text-zinc-700 dark:text-zinc-300">
              {l.includes.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </section>
        ) : null}
        {l.excludes.length > 0 ? (
          <section>
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">Kapsam dışı</h2>
            <ul className="mt-2 list-disc pl-5 text-sm text-zinc-700 dark:text-zinc-300">
              {l.excludes.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>

      <aside className="flex h-fit flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">{formatKurus(l.priceKurus)}</div>
        <dl className="grid grid-cols-2 gap-2 text-sm text-zinc-600 dark:text-zinc-400">
          <dt>Teslim</dt>
          <dd className="text-right font-medium text-zinc-900 dark:text-zinc-100">{l.deliveryDays} gün</dd>
          <dt>Revizyon</dt>
          <dd className="text-right font-medium text-zinc-900 dark:text-zinc-100">{l.revisions}</dd>
        </dl>
        <p className="text-xs text-zinc-500">
          Teklif istediğinde freelancer kapsamı onaylar, sözleşme bu paketten hazırlanır, iki taraf imzalar.
        </p>

        {session?.role === "CLIENT" ? (
          <ListingRequestForm listingId={l.id} />
        ) : session ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Teklif istemek için müşteri hesabı gerekir.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            <Link
              href={`/login?next=/ilanlar/${l.id}`}
              className="rounded-xl bg-brand px-4 py-2.5 text-center text-sm font-semibold text-brand-foreground"
            >
              Giriş yap, teklif iste
            </Link>
            <Link href="/register" className="text-center text-xs font-semibold text-brand">
              Hesabın yok mu? Kaydol
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
