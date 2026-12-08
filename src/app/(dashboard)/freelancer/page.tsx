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

const FREE_REF_LIMIT = 3;
const PRO_REF_LIMIT = 20;

const linkClass =
  "text-sm font-semibold text-brand underline-offset-4 hover:underline focus-visible:underline";

export default async function FreelancerOverviewPage() {
  const session = await requireRole("FREELANCER");
  const supabase = await createClient();

  const [contracts, requests, profileRes, refsRes, membershipRes] = await Promise.all([
    listContracts("freelancer", session.userId),
    listIncomingRequests(session.userId),
    supabase
      .from("profiles")
      .select("is_listed, featured_until")
      .eq("id", session.userId)
      .single(),
    supabase
      .from("profile_references")
      .select("id", { count: "exact", head: true })
      .eq("freelancer_id", session.userId),
    supabase
      .from("freelancer_memberships")
      .select("status, current_period_end")
      .eq("freelancer_id", session.userId)
      .maybeSingle(),
  ]);

  const listed = profileRes.data?.is_listed === true;
  const featured =
    !!profileRes.data?.featured_until && new Date(profileRes.data.featured_until) > new Date();
  const refCount = refsRes.count ?? 0;
  const m = membershipRes.data;
  const isPro =
    m?.status === "ACTIVE" ||
    (m?.status === "CANCELED" && !!m.current_period_end && new Date(m.current_period_end) > new Date());

  const limit = isPro ? PRO_REF_LIMIT : FREE_REF_LIMIT;
  const openRequests = requests.filter((r) => r.status === "OPEN").length;
  const waitingOnMe = contracts.filter((c) => c.needsAction !== null).length;

  const nothingPending = openRequests === 0 && waitingOnMe === 0 && listed;

  return (
    <div className="flex flex-col gap-10">
      <PageHeading
        title="Genel Bakış"
        subtitle="Profilin, gelen talepler ve sözleşmelerin tek yerde."
        action={
          <Link
            href={"/freelancer/profile" as Route}
            className="inline-flex items-center rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Profilim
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

        {!listed ? (
          <div className="rounded-xl border border-border bg-card px-4 py-3 text-sm">
            <p className="font-medium text-foreground">Profilin yayında değil, müşteriler seni bulamaz.</p>
            <p className="mt-1 text-muted-foreground">
              Referans projelerini ekle ve profilini yayına al; müşteriler seni listeden seçip teklif ister.
            </p>
            <Link href={"/freelancer/profile" as Route} className={`${linkClass} mt-2 inline-block`}>
              Profili tamamla
            </Link>
          </div>
        ) : null}

        {nothingPending ? (
          <p className="text-sm text-muted-foreground">Bekleyen bir iş yok.</p>
        ) : null}
      </section>

      <section aria-labelledby="my-profile" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="my-profile" className="text-base font-semibold text-foreground">
            Profilin
            <span className="tnum ml-2 text-sm font-normal text-muted-foreground">
              {refCount} / {limit} referans projesi
            </span>
          </h2>
          <Link href={"/freelancer/profile" as Route} className={linkClass}>
            Yönet
          </Link>
        </div>

        <p className="text-sm text-muted-foreground">
          {listed ? (featured ? "Yayındasın ve öne çıkıyorsun." : "Profilin yayında.") : "Profilin henüz yayında değil."}
        </p>

        <p className="text-sm text-muted-foreground">
          {isPro ? (
            <>Pro üyesin: 20 referans projesi, Pro rozeti ve liste önceliği.</>
          ) : (
            <>
              Ücretsiz pakette {FREE_REF_LIMIT} referans projesi ekleyebilirsin. Pro ile {PRO_REF_LIMIT}{" "}
              referans, rozet ve liste önceliği.{" "}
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
