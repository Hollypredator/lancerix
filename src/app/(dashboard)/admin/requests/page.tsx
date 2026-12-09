import type { Route } from "next";
import Link from "next/link";

import { EmptyState, PageHeading } from "@/components/page-shell";
import { requireRole } from "@/lib/auth/session";
import { listRequests, STALE_REQUEST_DAYS, type RequestFilter } from "@/lib/data/admin-marketplace";

import { CONTRACT_STATUS_LABEL, REQUEST_STATUS_LABEL } from "./labels";

const FILTERS: { key: RequestFilter; label: string }[] = [
  { key: "all", label: "Tümü" },
  { key: "open", label: "Yanıt bekleyen" },
  { key: "stale", label: `${STALE_REQUEST_DAYS}+ gündür bekleyen` },
  { key: "converted", label: "Sözleşmeye dönen" },
  { key: "declined", label: "Reddedilen" },
];

const dateTr = (iso: string) =>
  new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" });

/** Every quote request (client -> one freelancer) and the contract it became. */
export default async function AdminRequestsPage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ durum?: string }> }>) {
  await requireRole("ADMIN");
  const { durum } = await searchParams;
  const filter: RequestFilter = FILTERS.some((f) => f.key === durum) ? (durum as RequestFilter) : "all";
  const rows = await listRequests(filter, 200);

  return (
    <>
      <PageHeading
        title="Talepler & Sözleşmeler"
        subtitle="Müşterinin seçtiği freelancer'a gönderdiği teklif talepleri ve bunlardan doğan sözleşmeler."
      />

      <nav className="-mb-px flex items-center gap-1 overflow-x-auto border-b border-border">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={`/admin/requests${f.key === "all" ? "" : `?durum=${f.key}`}` as Route}
            className={`border-b-2 px-3 py-2.5 text-sm whitespace-nowrap ${
              filter === f.key
                ? "border-foreground font-medium text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <EmptyState title="Talep yok" description="Bu filtrede gösterilecek teklif talebi yok." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Talep</th>
                <th className="px-4 py-3 font-medium">Müşteri</th>
                <th className="px-4 py-3 font-medium">Freelancer</th>
                <th className="px-4 py-3 font-medium">Durum</th>
                <th className="px-4 py-3 font-medium">Sözleşme</th>
                <th className="px-4 py-3 font-medium">Tarih</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.id} className="align-top">
                  <td className="max-w-[18rem] px-4 py-3 font-medium text-foreground">{r.title}</td>
                  <td className="px-4 py-3">
                    {r.client ? (
                      <Link href={`/admin/users/${r.client.id}` as Route} className="hover:underline">
                        {r.client.fullName}
                      </Link>
                    ) : (
                      "?"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {r.freelancer ? (
                      <Link href={`/admin/users/${r.freelancer.id}` as Route} className="hover:underline">
                        {r.freelancer.fullName}
                      </Link>
                    ) : (
                      <span className="text-muted-foreground">{r.freelancerEmail || "?"}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{REQUEST_STATUS_LABEL[r.status] ?? r.status}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {r.contract ? (
                      <Link href={`/contracts/${r.contract.id}` as Route} className="hover:underline">
                        <span className="font-mono text-xs">{r.contract.reference}</span>
                        <span className="block text-xs text-muted-foreground">
                          {CONTRACT_STATUS_LABEL[r.contract.status] ?? r.contract.status}
                        </span>
                      </Link>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{dateTr(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
