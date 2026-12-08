import type { Route } from "next";
import Link from "next/link";

import { NeedsActionList } from "@/components/needs-action-list";
import { Money } from "@/components/money";
import { PageHeading } from "@/components/page-shell";
import { ContractList } from "@/components/panel/contract-list";
import { requireRole } from "@/lib/auth/session";
import { kurus, listContracts, listMilestones } from "@/lib/data/contracts";

const linkClass =
  "text-sm font-semibold text-brand underline-offset-4 hover:underline focus-visible:underline";

export default async function ClientOverviewPage() {
  const session = await requireRole("CLIENT");
  const [waiting, contracts] = await Promise.all([
    listMilestones(["AWAITING_PAYMENT"], "client", session.userId),
    listContracts("client", session.userId),
  ]);

  return (
    <div className="flex flex-col gap-10">
      <PageHeading
        title="Genel Bakış"
        subtitle="Teklif istediğin ilanlar ve sözleşmelerin."
        action={
          <Link
            href={"/ilanlar" as Route}
            className="inline-flex items-center rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            İlanlara göz at
          </Link>
        }
      />

      <NeedsActionList contracts={contracts} />

      {waiting.length > 0 ? (
        <section aria-labelledby="waiting" className="flex flex-col gap-3">
          <h2 id="waiting" className="text-base font-semibold text-foreground">
            Ödeme bekleyen aşamalar
          </h2>
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {waiting.map((m) => (
              <li key={m.id}>
                <Link
                  href={`/contracts/${m.contract_id}` as Route}
                  className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted/60 focus-visible:bg-muted/60"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground">{m.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {m.counterpartyName} · {m.contract.reference}
                    </span>
                  </span>
                  <span className="tnum shrink-0 text-sm font-semibold text-foreground">
                    <Money kurus={kurus(m.client_charge_kurus, "client_charge_kurus")} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="contracts" className="flex flex-col gap-3">
        <h2 id="contracts" className="text-base font-semibold text-foreground">
          Sözleşmeler
        </h2>
        {contracts.length > 0 ? (
          <ContractList contracts={contracts} />
        ) : (
          <div className="rounded-xl border border-border bg-card px-4 py-3 text-sm">
            <p className="font-medium text-foreground">Henüz sözleşmen yok.</p>
            <p className="mt-1 text-muted-foreground">
              Bir ilan seç, teklif iste; freelancer talebi kabul edince sözleşme o ilanın paketinden
              hazırlanır.
            </p>
            <Link href={"/ilanlar" as Route} className={`${linkClass} mt-2 inline-block`}>
              İlanlara göz at
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
