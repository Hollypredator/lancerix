"use client";

import type { Route } from "next";
import Link from "next/link";
import { useCallback, useEffect, useState, useTransition } from "react";
import { X } from "lucide-react";

import { matchBrief } from "@/app/freelancerlar/projen/actions";
import { FeaturedHeading } from "@/components/featured-heading";
import { FreelancerCard } from "@/components/freelancer-card";
import type { BriefCandidate, DirectoryFreelancer } from "@/lib/data/freelancers";
import { readBrief, saveBrief } from "@/lib/directory/brief-storage";
import { servicePath } from "@/lib/directory/service-pages";
import { SERVICE_CATALOG, SERVICE_LABEL } from "@/lib/validations/services";

type Results = {
  services: string[];
  items: BriefCandidate[];
  hasMore: boolean;
  featured: DirectoryFreelancer[];
  agencies: BriefCandidate[];
  page: number;
};

const chipClass =
  "inline-flex items-center gap-1 rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background";

export function BriefResults() {
  const [brief, setBrief] = useState<string | null | undefined>(undefined);
  const [results, setResults] = useState<Results | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const run = useCallback((text: string, services: string[] | undefined, page: number) => {
    startTransition(async () => {
      const r = await matchBrief({ brief: text, services, page });
      if (!r.ok) {
        setError(r.error);
        return;
      }
      setError(null);
      if (services === undefined) saveBrief({ brief: text, title: r.title });
      setResults((prev) => ({
        services: r.services,
        items: page > 1 && prev ? [...prev.items, ...r.items] : r.items,
        hasMore: r.hasMore,
        featured: page > 1 && prev ? prev.featured : r.featured,
        agencies: page > 1 && prev ? prev.agencies : r.agencies,
        page,
      }));
    });
  }, []);

  useEffect(() => {
    const stored = readBrief();
    setBrief(stored?.brief ?? null);
    if (stored) run(stored.brief, undefined, 1);
  }, [run]);

  if (brief === undefined) return null;

  if (brief === null) {
    return (
      <div className="flex flex-col items-start gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">Önce projeni anlat</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Ne yaptırmak istediğini birkaç cümleyle yaz, işine uyan freelancer&apos;ları gösterelim.
        </p>
        <Link href="/" className="text-sm font-semibold text-brand underline underline-offset-4">
          Ana sayfaya dön ve projeni anlat
        </Link>
      </div>
    );
  }

  const services = results?.services ?? [];
  const addable = Object.values(SERVICE_CATALOG).flatMap((g) => g.items).filter((i) => !services.includes(i.value));

  return (
    <div className="flex flex-col gap-8" aria-busy={pending}>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Brief&apos;ine uyan freelancer&apos;lar
        </h1>
        <p className="mt-2 line-clamp-2 max-w-[70ch] text-sm text-zinc-600 dark:text-zinc-400">&ldquo;{brief}&rdquo;</p>
      </div>

      {results ? (
        <div className="-mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Brief&apos;ine göre:</span>
          {services.length === 0 ? (
            <span className="text-xs text-muted-foreground">tüm hizmetler</span>
          ) : (
            services.map((s) => (
              <span key={s} className={chipClass}>
                {SERVICE_LABEL[s] ?? s}
                <button
                  type="button"
                  aria-label={`${SERVICE_LABEL[s] ?? s} hizmetini kaldır`}
                  onClick={() => run(brief, services.filter((x) => x !== s), 1)}
                  className="-mr-1 rounded-full p-0.5 hover:bg-background/20"
                >
                  <X className="size-3" aria-hidden />
                </button>
              </span>
            ))
          )}
          {services.length < 3 ? (
            <select
              aria-label="Hizmet ekle"
              value=""
              onChange={(e) => e.target.value && run(brief, [...services, e.target.value], 1)}
              className="rounded-full border border-border bg-card px-3 py-1 text-xs"
            >
              <option value="">+ Hizmet ekle</option>
              {addable.map((i) => (
                <option key={i.value} value={i.value}>
                  {i.label}
                </option>
              ))}
            </select>
          ) : null}
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      ) : null}

      {!results && pending ? <p className="text-sm text-muted-foreground">Freelancer&apos;lar aranıyor…</p> : null}

      {results && results.featured.length > 0 ? (
        <section aria-label="Öne çıkanlar" className="flex flex-col gap-3">
          <FeaturedHeading />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.featured.map((f) => (
              <FreelancerCard key={f.publicId} f={f} />
            ))}
          </ul>
        </section>
      ) : null}

      {results && results.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700">
          <p>Bu iş için henüz uyan freelancer yok.</p>
          <p className="mt-3 flex flex-wrap justify-center gap-4">
            {services[0] ? (
              <Link href={servicePath(services[0]) as Route} className="font-semibold text-brand underline underline-offset-4">
                {SERVICE_LABEL[services[0]]} sayfasına bak
              </Link>
            ) : null}
            <Link href="/freelancerlar" className="font-semibold text-brand underline underline-offset-4">
              Kategoriden seç
            </Link>
          </p>
        </div>
      ) : null}

      {results && results.items.length > 0 ? (
        <section aria-label="Brief'ine uyan freelancer'lar" className="flex flex-col gap-4">
          {results.agencies.length > 0 ? (
            <h2 className="text-base font-semibold text-foreground">Freelancer&apos;lar</h2>
          ) : null}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.items.map((f) => (
              <FreelancerCard key={f.publicId} f={f} similarWork={f.matchReference} />
            ))}
          </ul>
          {results.hasMore ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => run(brief, services, results.page + 1)}
              className="self-center rounded-full border border-border px-5 py-2 text-sm font-semibold hover:bg-muted disabled:opacity-60"
            >
              Daha fazla göster
            </button>
          ) : null}
        </section>
      ) : null}

      {results && results.agencies.length > 0 ? (
        <section aria-label="Brief'ine uyan ajanslar" className="flex flex-col gap-4">
          <h2 className="text-base font-semibold text-foreground">Ajanslar</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.agencies.map((f) => (
              <FreelancerCard key={f.publicId} f={f} agency similarWork={f.matchReference} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
