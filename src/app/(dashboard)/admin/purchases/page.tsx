import type { Route } from "next";
import Link from "next/link";

import { PageHeading, Panel, Stat } from "@/components/page-shell";
import { requireRole } from "@/lib/auth/session";
import {
  isProState,
  listPurchases,
  PRO_STATE_LABEL,
  type ProState,
} from "@/lib/data/admin-marketplace";

const dateTr = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "-";

const STATE_TONE: Record<ProState, string> = {
  active:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
  ending:
    "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
  past_due: "bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300",
  pending: "bg-muted text-muted-foreground",
  ended: "bg-muted text-muted-foreground",
  none: "bg-muted text-muted-foreground",
};

/**
 * Who bought what: Pro memberships (Polar subscription) and "Öne çıkar"
 * boosts. Amounts, refunds and invoices live in Polar; this is the
 * Lancerix side of each purchase.
 */
export default async function AdminPurchasesPage() {
  await requireRole("ADMIN");
  const { memberships, boosts } = await listPurchases();
  const now = Date.now();

  const activePro = memberships.filter((m) => isProState(m.state)).length;
  const pastDue = memberships.filter((m) => m.state === "past_due").length;
  const ending = memberships.filter((m) => m.state === "ending").length;
  const pendingPro = memberships.filter((m) => m.state === "pending").length;
  const paidBoosts = boosts.filter((b) => b.paymentStatus === "PAID");
  const pendingBoosts = boosts.filter((b) => b.paymentStatus === "PENDING").length;
  const paidLast30 = paidBoosts.filter(
    (b) =>
      b.paidAt && now - new Date(b.paidAt).getTime() < 30 * 24 * 60 * 60 * 1000,
  ).length;

  return (
    <>
      <PageHeading
        title="Satın Almalar"
        subtitle="Pro üyelikler ve öne çıkarmalar. Tutarlar, iadeler ve faturalar Polar panelinde."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Pro üyeler"
          value={activePro}
          hint={`${ending} tanesi iptal etti, dönem sonunda düşecek`}
        />
        <Stat
          label="Ödemesi başarısız"
          value={pastDue}
          hint="Polar yeniden deniyor; düzelmezse Pro düşer"
        />
        <Stat
          label="Öne çıkarma (30 gün)"
          value={paidLast30}
          hint={`toplam ${paidBoosts.length} ödenmiş`}
        />
        <Stat
          label="Yarım kalan ödeme"
          value={pendingPro + pendingBoosts}
          hint="ödeme sayfasına gidip tamamlamayanlar"
        />
      </div>

      {/* A row is created when checkout STARTS, so the list also holds unpaid
          attempts: the title counts real Pro separately from those. */}
      <Panel title={`Pro üyelikler: ${activePro} aktif · ${pendingPro} ödeme bekliyor`}>
        {memberships.length === 0 ? (
          <p className="text-sm text-muted-foreground">Henüz Pro üyelik yok.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border text-left text-xs text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">Freelancer</th>
                  <th className="py-2 pr-4 font-medium">Durum</th>
                  <th className="py-2 pr-4 font-medium">Başlangıç</th>
                  <th className="py-2 pr-4 font-medium">Dönem sonu</th>
                  <th className="py-2 font-medium">İptal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {memberships.map((m, i) => (
                  <tr key={m.freelancer?.id ?? i}>
                    <td className="py-2.5 pr-4">
                      {m.freelancer ? (
                        <Link
                          href={`/admin/users/${m.freelancer.id}` as Route}
                          className="hover:underline"
                        >
                          {m.freelancer.fullName}
                        </Link>
                      ) : (
                        "?"
                      )}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATE_TONE[m.state]}`}
                      >
                        {PRO_STATE_LABEL[m.state]}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 whitespace-nowrap text-muted-foreground">
                      {dateTr(m.createdAt)}
                    </td>
                    <td className="py-2.5 pr-4 whitespace-nowrap text-muted-foreground">
                      {dateTr(m.currentPeriodEnd)}
                    </td>
                    <td className="py-2.5 whitespace-nowrap text-muted-foreground">
                      {dateTr(m.canceledAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel title={`Öne çıkarmalar: ${paidBoosts.length} ödenmiş · ${pendingBoosts} ödeme bekliyor`}>
        {boosts.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Henüz öne çıkarma satın alınmadı.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border text-left text-xs text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">Freelancer</th>
                  <th className="py-2 pr-4 font-medium">Süre</th>
                  <th className="py-2 pr-4 font-medium">Ödeme</th>
                  <th className="py-2 pr-4 font-medium">Ödendiği tarih</th>
                  <th className="py-2 font-medium">Başlatıldığı tarih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {boosts.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2.5 pr-4">
                      {b.freelancer ? (
                        <Link
                          href={`/admin/users/${b.freelancer.id}` as Route}
                          className="hover:underline"
                        >
                          {b.freelancer.fullName}
                        </Link>
                      ) : (
                        "?"
                      )}
                    </td>
                    <td className="py-2.5 pr-4 whitespace-nowrap">
                      {b.days} gün
                    </td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          b.paymentStatus === "PAID"
                            ? STATE_TONE.active
                            : STATE_TONE.pending
                        }`}
                      >
                        {b.paymentStatus === "PAID" ? "Ödendi" : "Tamamlanmadı"}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 whitespace-nowrap text-muted-foreground">
                      {dateTr(b.paidAt)}
                    </td>
                    <td className="py-2.5 whitespace-nowrap text-muted-foreground">
                      {dateTr(b.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
