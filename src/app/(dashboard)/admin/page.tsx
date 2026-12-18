import type { Route } from "next";
import Link from "next/link";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

import { PageHeading, Panel, Stat } from "@/components/page-shell";
import { requireRole } from "@/lib/auth/session";
import {
  FEATURED_SLOTS,
  getMarketplaceOverview,
  listRecentSignups,
  listRequests,
  STALE_REQUEST_DAYS,
} from "@/lib/data/admin-marketplace";
import { ROLE_LABEL } from "@/lib/labels";

import { REQUEST_STATUS_LABEL } from "./requests/labels";

const dateTr = (iso: string) =>
  new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });

/** A "needs a look" line; only rendered when its count is above zero. */
function Attention({
  href,
  children,
}: Readonly<{ href: Route; children: React.ReactNode }>) {
  return (
    <li>
      <Link
        href={href}
        className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50/60 px-4 py-3 text-sm text-amber-900 hover:bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200"
      >
        <AlertTriangle className="size-4 shrink-0" aria-hidden />
        {children}
      </Link>
    </li>
  );
}

/**
 * The marketplace at a glance: who signed up, which profiles are public,
 * which quote requests are waiting and how many became contracts. Payment is
 * off-platform, so Lancerix's own revenue is Pro memberships and boosts.
 */
export default async function AdminHomePage() {
  await requireRole("ADMIN");
  const [m, signups, requests] = await Promise.all([
    getMarketplaceOverview(),
    listRecentSignups(6),
    listRequests("all", 6),
  ]);

  const attention = [
    m.requests.staleOpen > 0 ? (
      <Attention key="stale" href={"/admin/requests?durum=stale" as Route}>
        {m.requests.staleOpen} talep {STALE_REQUEST_DAYS}+ gündür freelancer
        yanıtı bekliyor
      </Attention>
    ) : null,
    m.profiles.newlyListed7Days > 0 ? (
      <Attention key="new" href={"/admin/profiles?durum=listed" as Route}>
        Son 7 günde {m.profiles.newlyListed7Days} profil yayına alındı, göz at
      </Attention>
    ) : null,
  ].filter(Boolean);

  return (
    <>
      <PageHeading
        title="Yönetici Masası"
        subtitle="Profiller, teklif talepleri ve sözleşmeler tek bakışta."
      />

      {attention.length > 0 ? (
        <ul className="flex flex-col gap-2">{attention}</ul>
      ) : (
        <p className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
          <CheckCircle2 className="size-4 shrink-0" aria-hidden />
          Her şey yolunda, bekleyen bir şey yok.
        </p>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-base font-semibold text-foreground">Pazar yeri</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Stat
            label="Yayındaki freelancerlar"
            value={m.profiles.listed}
            hint={`${m.users.freelancers} freelancer'dan · ajanslar hariç`}
          />
          <Stat
            label="Yayındaki ajanslar"
            value={m.profiles.listedAgencies}
            hint={`${m.users.agencies} ajans hesabından`}
          />
          <Stat
            label="Kullanıcılar"
            value={m.users.freelancers + m.users.agencies + m.users.clients}
            hint={`${m.users.freelancers} freelancer, ${m.users.agencies} ajans, ${m.users.clients} müşteri · son 7 günde +${m.users.newLast7Days}`}
          />
          <Stat
            label="Açık teklif talepleri"
            value={m.requests.open}
            hint={`son 7 günde +${m.requests.newLast7Days} · ${m.requests.converted} sözleşmeye döndü, ${m.requests.declined} reddedildi`}
          />
          <Stat
            label="Sözleşmeler"
            value={m.agreements.signed}
            hint={`imzalı ve sürüyor · ${m.agreements.negotiating} pazarlıkta, ${m.agreements.fulfilled} tamamlandı, ${m.agreements.closed} kapandı`}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-foreground">
            Gelir kaynakları
          </h2>
          <Link
            href="/admin/purchases"
            className="text-xs font-semibold text-brand"
          >
            Satın almalar
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat
            label="Pro üyeler"
            value={m.profiles.pro}
            hint="aktif abonelik (iptal edip süresi dolmayanlar dahil)"
          />
          <Stat
            label="Öne çıkan profiller"
            value={`${m.profiles.featured} / ${FEATURED_SLOTS}`}
            hint="şu an dolu öne çıkarma slotu"
          />
          <Stat
            label="Ödenen öne çıkarmalar"
            value={m.boosts.paidLast30Days}
            hint={`son 30 gün · toplam ${m.boosts.paidTotal}`}
          />
          <Stat
            label="Askıdaki hesaplar"
            value={m.users.suspended}
            hint="listede görünmez, yeni sözleşme başlatamaz"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Ödemeler Polar üzerinden alınır; tutarlar ve iadeler Polar panelinde.
          Freelancer ile müşteri arasındaki ödeme platform dışında yapılır,
          Lancerix komisyon almaz.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Son talepler"
          action={
            <Link
              href="/admin/requests"
              className="text-xs font-semibold text-brand"
            >
              Tümü
            </Link>
          }
        >
          {requests.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Henüz teklif talebi yok.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {requests.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-foreground">
                      {r.title}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {r.client?.fullName ?? "?"} →{" "}
                      {r.freelancer?.fullName ?? (r.freelancerEmail || "?")}
                    </div>
                  </div>
                  <div className="shrink-0 text-right text-xs text-muted-foreground">
                    <div>{REQUEST_STATUS_LABEL[r.status] ?? r.status}</div>
                    <div>{dateTr(r.createdAt)}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Son kayıtlar"
          action={
            <Link
              href="/admin/users"
              className="text-xs font-semibold text-brand"
            >
              Tümü
            </Link>
          }
        >
          {signups.length === 0 ? (
            <p className="text-sm text-muted-foreground">Henüz kayıt yok.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {signups.map((u) => (
                <li
                  key={u.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <Link
                    href={`/admin/users/${u.id}` as Route}
                    className="min-w-0 hover:underline"
                  >
                    <div className="truncate font-medium text-foreground">
                      {u.fullName}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {u.isAgency
                        ? "Ajans"
                        : (ROLE_LABEL[u.role as keyof typeof ROLE_LABEL] ??
                          u.role)}
                      {u.role === "FREELANCER"
                        ? u.isListed
                          ? " · yayında"
                          : " · yayında değil"
                        : ""}
                    </div>
                  </Link>
                  <div className="shrink-0 text-xs text-muted-foreground">
                    {dateTr(u.createdAt)}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
