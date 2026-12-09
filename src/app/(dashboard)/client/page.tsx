import type { Route } from "next";
import Link from "next/link";

import { Money } from "@/components/money";
import { PageHeading } from "@/components/page-shell";
import { requireRole } from "@/lib/auth/session";
import { listContracts } from "@/lib/data/contracts";
import { listOutgoingRequests } from "@/lib/data/project-requests";

const linkClass =
  "text-sm font-semibold text-brand underline-offset-4 hover:underline focus-visible:underline";
const primaryButton =
  "inline-flex items-center rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
const rowLink =
  "flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted/60 focus-visible:bg-muted/60";

const REQUEST_STATUS: Record<string, string> = {
  OPEN: "Cevap bekliyor",
  CONVERTED: "Teklif geldi",
  DECLINED: "Freelancer reddetti",
};

const HOW_IT_WORKS = [
  { title: "Freelancer seç", body: "Kategoriye göre filtrele, referans projelerine bak." },
  { title: "Teklif iste", body: "İşi kısaca anlat; freelancer fiyat ve kapsamla döner." },
  { title: "Birini imzala", body: "Teklifi incele, gerekirse değişiklik iste, sonra imzala." },
] as const;

/**
 * The client's side of the same flow: who did I ask, which offers wait on my
 * signature, which agreements are live. Payment happens outside the platform,
 * so there is no payment or milestone section.
 */
export default async function ClientOverviewPage() {
  const session = await requireRole("CLIENT");
  const [contracts, requests] = await Promise.all([
    listContracts("client", session.userId),
    listOutgoingRequests(session.userId),
  ]);

  const agreements = contracts.filter((c) => c.product_type === "AGREEMENT");
  const awaitingMe = agreements.filter((c) => c.needsAction !== null);
  const active = agreements.filter((c) => c.status === "ACTIVE");
  const nothingYet = requests.length === 0 && contracts.length === 0;

  return (
    <div className="flex flex-col gap-10">
      <PageHeading
        title="Genel Bakış"
        subtitle="Teklif istediğin freelancer'lar, gelen teklifler ve sözleşmelerin."
        action={
          <Link href={"/freelancerlar" as Route} className={primaryButton}>
            Freelancer bul
          </Link>
        }
      />

      {nothingYet ? (
        <section aria-labelledby="how" className="rounded-xl border border-border bg-card p-6">
          <h2 id="how" className="text-base font-semibold text-foreground">
            Nasıl çalışır?
          </h2>
          <ol className="mt-4 grid gap-4 sm:grid-cols-3">
            {HOW_IT_WORKS.map((step, i) => (
              <li key={step.title} className="flex gap-3">
                <span className="tnum flex size-7 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-semibold text-brand">
                  {i + 1}
                </span>
                <span>
                  <span className="block text-sm font-medium text-foreground">{step.title}</span>
                  <span className="block text-sm text-muted-foreground">{step.body}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-xs text-muted-foreground">
            Ödeme aranızda, platform dışında yapılır; Lancerix ücret almaz.
          </p>
        </section>
      ) : null}

      {awaitingMe.length > 0 ? (
        <section aria-labelledby="awaiting" className="flex flex-col gap-3">
          <h2 id="awaiting" className="text-base font-semibold text-foreground">
            İmzanı bekleyen teklifler
          </h2>
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-brand/40 bg-card">
            {awaitingMe.map((c) => (
              <li key={c.id}>
                <Link href={`/contracts/${c.id}` as Route} className={rowLink}>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground">{c.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {c.counterpartyName}
                      {c.due_date ? ` · teslim ${c.due_date}` : ""}
                      {` · ${c.revisions_included ?? 0} revizyon`}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="tnum block text-sm font-semibold text-foreground">
                      <Money kurus={c.project_amount_kurus} />
                    </span>
                    <span className="text-xs font-semibold text-brand">İncele</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {requests.length > 0 ? (
        <section aria-labelledby="requests" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="requests" className="text-base font-semibold text-foreground">
              Taleplerin
            </h2>
            <Link href={"/client/requests" as Route} className={linkClass}>
              Tümü
            </Link>
          </div>
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {requests.slice(0, 5).map((r) => (
              <li key={r.id}>
                <Link
                  href={(r.status === "CONVERTED" && r.contract_id ? `/contracts/${r.contract_id}` : "/client/requests") as Route}
                  className={rowLink}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground">{r.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">{r.counterpartyName}</span>
                  </span>
                  <span
                    className={`shrink-0 text-xs font-medium ${r.status === "CONVERTED" ? "text-brand" : "text-muted-foreground"}`}
                  >
                    {REQUEST_STATUS[r.status] ?? r.status}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {!nothingYet ? (
        <section aria-labelledby="active" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="active" className="text-base font-semibold text-foreground">
              Aktif sözleşmeler
            </h2>
            {contracts.length > 0 ? (
              <Link href={"/client/contracts" as Route} className={linkClass}>
                Tüm sözleşmeler
              </Link>
            ) : null}
          </div>
          {active.length > 0 ? (
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
              {active.map((c) => {
                const left = Math.max((c.revisions_included ?? 0) - c.revisions_used, 0);
                return (
                  <li key={c.id}>
                    <Link href={`/contracts/${c.id}` as Route} className={rowLink}>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-foreground">{c.title}</span>
                        <span className="block truncate text-xs text-muted-foreground">{c.counterpartyName}</span>
                      </span>
                      <span className="tnum shrink-0 text-xs text-muted-foreground">
                        {left > 0 ? `${left} revizyon hakkın kaldı` : "Revizyon hakkın bitti"}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Bir teklifi imzaladığında sözleşme burada görünür.</p>
          )}
        </section>
      ) : null}
    </div>
  );
}
