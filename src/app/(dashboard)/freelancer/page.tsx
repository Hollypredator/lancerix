import type { Route } from "next";
import Link from "next/link";

import { NeedsActionList } from "@/components/needs-action-list";
import { PageHeading } from "@/components/page-shell";
import { ContractList } from "@/components/panel/contract-list";
import { requireRole } from "@/lib/auth/session";
import { listContracts } from "@/lib/data/contracts";
import { listIncomingRequests } from "@/lib/data/project-requests";
import { formatKurus } from "@/lib/escrow/money";
import { createClient } from "@/lib/supabase/server";

const FREE_LIVE_LIMIT = 3;
const PRO_LIVE_LIMIT = 20;

const LISTING_STATUS = { DRAFT: "Taslak", PUBLISHED: "Yayında", PAUSED: "Durduruldu" } as const;

const linkClass =
  "text-sm font-semibold text-brand underline-offset-4 hover:underline focus-visible:underline";

export default async function FreelancerOverviewPage() {
  const session = await requireRole("FREELANCER");
  const supabase = await createClient();

  const [contracts, requests, listingsRes, membershipRes] = await Promise.all([
    listContracts("freelancer", session.userId),
    listIncomingRequests(session.userId),
    supabase
      .from("service_listings")
      .select("id, title, price_kurus, delivery_days, status, featured_until")
      .eq("freelancer_id", session.userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("freelancer_memberships")
      .select("status, current_period_end")
      .eq("freelancer_id", session.userId)
      .maybeSingle(),
  ]);

  const listings = listingsRes.data ?? [];
  const m = membershipRes.data;
  const isPro =
    m?.status === "ACTIVE" ||
    (m?.status === "CANCELED" && !!m.current_period_end && new Date(m.current_period_end) > new Date());

  const live = listings.filter((l) => l.status === "PUBLISHED").length;
  const limit = isPro ? PRO_LIVE_LIMIT : FREE_LIVE_LIMIT;
  const openRequests = requests.filter((r) => r.status === "OPEN").length;
  const waitingOnMe = contracts.filter((c) => c.needsAction !== null).length;
  const now = new Date();

  const nothingPending = openRequests === 0 && waitingOnMe === 0 && live > 0;

  return (
    <div className="flex flex-col gap-10">
      <PageHeading
        title="Genel Bakış"
        subtitle="İlanların, gelen talepler ve sözleşmelerin tek yerde."
        action={
          <Link
            href={"/freelancer/listings" as Route}
            className="inline-flex items-center rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Yeni ilan
          </Link>
        }
      />

      <section aria-labelledby="next-steps" className="flex flex-col gap-3">
        <h2 id="next-steps" className="text-base font-semibold text-foreground">
          Sıradaki adımlar
        </h2>

        {openRequests > 0 ? (
          <Link
            href={"/freelancer/requests" as Route}
            className="flex items-center justify-between gap-3 rounded-xl border border-brand/40 bg-brand-muted px-4 py-3 text-sm transition-colors hover:border-brand focus-visible:border-brand"
          >
            <span className="font-medium text-foreground">
              {openRequests} yeni teklif talebi cevap bekliyor
            </span>
            <span className="shrink-0 font-semibold text-brand">İncele</span>
          </Link>
        ) : null}

        <NeedsActionList contracts={contracts} />

        {live === 0 ? (
          <div className="rounded-xl border border-border bg-card px-4 py-3 text-sm">
            <p className="font-medium text-foreground">Yayında ilanın yok, müşteriler seni bulamaz.</p>
            <p className="mt-1 text-muted-foreground">
              Sabit kapsam, fiyat ve teslim süresiyle bir ilan aç; teklif istendiğinde sözleşme bu
              paketten hazırlanır.
            </p>
            <Link href={"/freelancer/listings" as Route} className={`${linkClass} mt-2 inline-block`}>
              İlan aç
            </Link>
          </div>
        ) : null}

        {nothingPending ? (
          <p className="text-sm text-muted-foreground">Bekleyen bir iş yok.</p>
        ) : null}
      </section>

      <section aria-labelledby="my-listings" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="my-listings" className="text-base font-semibold text-foreground">
            İlanların
            <span className="tnum ml-2 text-sm font-normal text-muted-foreground">
              {live} / {limit} yayında
            </span>
          </h2>
          <Link href={"/freelancer/listings" as Route} className={linkClass}>
            Yönet
          </Link>
        </div>

        {listings.length > 0 ? (
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {listings.slice(0, 5).map((l) => {
              const featured = l.featured_until && new Date(l.featured_until) > now;
              return (
                <li key={l.id} className="flex items-center justify-between gap-4 px-4 py-3">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground">{l.title}</span>
                    <span className="block text-xs text-muted-foreground">
                      <span className="tnum">{formatKurus(Number(l.price_kurus))}</span> · {l.delivery_days} gün ·{" "}
                      {LISTING_STATUS[l.status]}
                      {featured ? " · Öne çıkan" : ""}
                    </span>
                  </span>
                  {l.status === "PUBLISHED" ? (
                    <Link href={`/ilanlar/${l.id}` as Route} className={`${linkClass} shrink-0`}>
                      Görüntüle
                    </Link>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : null}

        <p className="text-sm text-muted-foreground">
          {isPro ? (
            <>Pro üyesin: 20 yayında ilan, Pro rozeti ve liste önceliği.</>
          ) : (
            <>
              Ücretsiz pakette {FREE_LIVE_LIMIT} yayında ilan açabilirsin. Pro ile {PRO_LIVE_LIMIT} ilan,
              rozet ve liste önceliği.{" "}
              <Link href={"/freelancer/pro" as Route} className={linkClass}>
                Pro&apos;yu gör
              </Link>
            </>
          )}
        </p>
      </section>

      <section aria-labelledby="my-contracts" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="my-contracts" className="text-base font-semibold text-foreground">
            Sözleşmeler
          </h2>
          {contracts.length > 4 ? (
            <Link href={"/freelancer/contracts" as Route} className={linkClass}>
              Tümü ({contracts.length})
            </Link>
          ) : null}
        </div>
        {contracts.length > 0 ? (
          <ContractList contracts={contracts.slice(0, 4)} />
        ) : (
          <p className="text-sm text-muted-foreground">
            Bir müşteri teklif istediğinde talebi sözleşmeye çevirirsin; imzalanan sözleşmeler burada
            görünür.
          </p>
        )}
      </section>
    </div>
  );
}
