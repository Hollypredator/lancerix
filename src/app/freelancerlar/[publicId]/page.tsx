import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProfileRequestForm } from "@/app/freelancerlar/request-form";
import { optionalSession } from "@/lib/auth/session";
import { getFreelancerProfile } from "@/lib/data/freelancers";
import { formatKurus } from "@/lib/escrow/money";
import { socialMetadata } from "@/lib/seo";
import { SERVICE_CATALOG } from "@/lib/validations/services";

export const revalidate = 60;

const SERVICE_LABEL = new Map<string, string>(
  Object.values(SERVICE_CATALOG).flatMap((c) => c.items.map((i) => [i.value, i.label] as const)),
);

export async function generateMetadata({
  params,
}: Readonly<{ params: Promise<{ publicId: string }> }>): Promise<Metadata> {
  const { publicId } = await params;
  const f = await getFreelancerProfile(publicId);
  if (!f) return { title: "Profil bulunamadı - Lancerix" };
  const title = `${f.fullName}${f.headline ? `, ${f.headline}` : ""} | Lancerix`;
  const description = (f.bio ?? "").slice(0, 155);
  return { title, description, ...socialMetadata({ title, description }) };
}

export default async function FreelancerPage({
  params,
}: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const { publicId } = await params;
  const f = await getFreelancerProfile(publicId);
  if (!f) notFound();
  const session = await optionalSession();
  const services = f.services
    .map((s) => SERVICE_LABEL.get(s))
    .filter((s): s is string => Boolean(s));

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <article className="flex flex-col gap-8 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div>
          <Link href="/freelancerlar" className="text-xs font-semibold text-brand">
            &larr; Tüm freelancer&apos;lar
          </Link>
          <h1 className="mt-3 flex items-center gap-2 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {f.fullName}
            {f.isPro ? (
              <span className="rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                Pro
              </span>
            ) : null}
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {[f.headline, f.location].filter(Boolean).join(", ")}
            {f.completedContracts > 0 ? `, ${f.completedContracts} tamamlanan iş` : ""}
          </p>
        </div>

        {f.bio ? (
          <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
            {f.bio}
          </p>
        ) : null}

        {services.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {services.map((s) => (
              <li key={s} className="rounded-full border border-zinc-200 px-3 py-1 text-xs text-zinc-700 dark:border-zinc-700 dark:text-zinc-300">
                {s}
              </li>
            ))}
          </ul>
        ) : null}

        <section>
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">Referans projeleri</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {f.references.map((r) => (
              <li key={r.title + (r.year ?? "")} className="flex flex-col gap-1.5 rounded-xl border border-zinc-200 p-4 dark:border-zinc-700">
                <div className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">{r.title}</div>
                {r.year ? <div className="text-xs text-zinc-500">{r.year}</div> : null}
                {r.description ? (
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">{r.description}</p>
                ) : null}
                {r.url ? (
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noreferrer noopener nofollow"
                    className="mt-auto text-xs font-semibold text-brand underline underline-offset-4"
                  >
                    Projeyi aç
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      </article>

      <aside className="flex h-fit flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">Teklif iste</h2>
        {f.startingPriceKurus ? (
          <p className="text-sm text-zinc-700 dark:text-zinc-300">
            Başlangıç fiyatı:{" "}
            <span className="font-semibold">{formatKurus(f.startingPriceKurus)}</span>
            <span className="block text-xs text-zinc-500">Teklif değildir, kapsama göre değişir.</span>
          </p>
        ) : null}
        <p className="text-xs text-zinc-500">
          Talebin yalnızca {f.fullName} kişisine gider. Fiyat ve süreyi o yanıtlar, sonra sözleşme hazırlanır.
        </p>

        {session?.role === "CLIENT" ? (
          <ProfileRequestForm publicId={f.publicId} />
        ) : session ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Teklif istemek için müşteri hesabı gerekir.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            <Link
              href={`/login?next=/freelancerlar/${f.publicId}`}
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
