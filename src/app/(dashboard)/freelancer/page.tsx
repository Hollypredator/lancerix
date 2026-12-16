import type { Route } from "next";
import Link from "next/link";

import { Money } from "@/components/money";
import { PageHeading } from "@/components/page-shell";
import { isAgencyAccount, requireRole } from "@/lib/auth/session";
import { listContracts } from "@/lib/data/contracts";
import { listIncomingRequests } from "@/lib/data/project-requests";
import { listingChecklist } from "@/lib/directory/listing-checklist";
import { createClient } from "@/lib/supabase/server";
import { FREE_REFERENCE_LIMIT, PRO_REFERENCE_LIMIT } from "@/lib/validations/directory";
import { isOfferAwaitingAnswer } from "@/lib/contracts/agreement-status";

const linkClass =
  "text-sm font-semibold text-brand underline-offset-4 hover:underline focus-visible:underline";
const primaryButton =
  "inline-flex items-center rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
const rowLink =
  "flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted/60 focus-visible:bg-muted/60";

function daysAgo(iso: string): string {
  const days = Math.floor((Date.now() - Date.parse(iso)) / 86_400_000);
  if (days <= 0) return "bugün";
  if (days === 1) return "dün";
  return `${days} gün önce`;
}

function SectionTitle({ id, children, action }: Readonly<{ id: string; children: React.ReactNode; action?: React.ReactNode }>) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 id={id} className="text-base font-semibold text-foreground">
        {children}
      </h2>
      {action}
    </div>
  );
}

/**
 * The freelancer's day in one screen: is my profile findable, who asked me
 * for an offer, which offers wait on the client, which agreements are live.
 * Every number here is a real count; nothing is estimated or invented.
 */
export default async function FreelancerOverviewPage() {
  const session = await requireRole("FREELANCER");
  const supabase = await createClient();

  const [agency, contracts, requests, profileRes, refsRes, membershipRes] = await Promise.all([
    isAgencyAccount(session.userId),
    listContracts("freelancer", session.userId),
    listIncomingRequests(session.userId),
    supabase
      .from("profiles")
      .select("headline, bio, services, is_listed, featured_until")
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

  const profile = profileRes.data;
  const listed = profile?.is_listed === true;
  const featuredUntil =
    profile?.featured_until && new Date(profile.featured_until) > new Date() ? new Date(profile.featured_until) : null;
  const refCount = refsRes.count ?? 0;
  const m = membershipRes.data;
  const isPro =
    m?.status === "ACTIVE" ||
    (m?.status === "CANCELED" && !!m.current_period_end && new Date(m.current_period_end) > new Date());
  const refLimit = isPro ? PRO_REFERENCE_LIMIT : FREE_REFERENCE_LIMIT;

  const checklist = listingChecklist({
    headline: profile?.headline ?? null,
    bio: profile?.bio ?? null,
    services: profile?.services ?? null,
    referenceCount: refCount,
    isListed: listed,
  });
  const missing = checklist.items.filter((i) => i.key !== "listed" && !i.ok).length;

  const openRequests = requests.filter((r) => r.status === "OPEN");
  const agreements = contracts.filter((c) => c.product_type === "AGREEMENT");
  const pendingOffers = agreements.filter((c) => isOfferAwaitingAnswer(c.status));
  const activeAgreements = agreements.filter((c) => c.status === "ACTIVE");
  // An agency is greeted by its whole name, a person by their first name.
  const firstName = agency ? session.fullName : (session.fullName.split(" ")[0] ?? session.fullName);

  return (
    <div className="flex flex-col gap-10">
      <PageHeading
        title={`Merhaba, ${firstName}`}
        subtitle={agency ? "Ajans profilin, gelen talepler ve tekliflerin tek yerde." : "Profilin, gelen talepler ve tekliflerin tek yerde."}
        action={
          listed ? (
            <Link href={`/freelancerlar/${session.publicId}` as Route} className={primaryButton}>
              Profilimi gör
            </Link>
          ) : (
            <Link href={"/freelancer/profile" as Route} className={primaryButton}>
              Profili tamamla
            </Link>
          )
        }
      />

      <section aria-labelledby="profile-status" className="rounded-xl border border-border bg-card p-5">
        <SectionTitle
          id="profile-status"
          action={
            <Link href={"/freelancer/profile" as Route} className={linkClass}>
              Yönet
            </Link>
          }
        >
          Profil durumu
        </SectionTitle>

        {listed ? (
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-foreground">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span aria-hidden className="size-2 rounded-full bg-emerald-500" />
              Yayında
            </span>
            {featuredUntil ? (
              <span className="text-muted-foreground">
                · Öne çıkıyor ({featuredUntil.toLocaleDateString("tr-TR")} tarihine kadar)
              </span>
            ) : null}
            {isPro ? <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-semibold text-brand">Pro</span> : null}
          </p>
        ) : (
          <>
            <p className="mt-3 text-sm text-muted-foreground">
              {agency ? "Profilin yayında değil; ajansın vitrinde görünmüyor." : "Profilin yayında değil; müşteriler seni listede göremez."}
              {checklist.readyToList
                ? " Her şey hazır, yayına alabilirsin."
                : ` Yayına almak için ${missing} adım kaldı:`}
            </p>
            <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
              {checklist.items.map((i) => (
                <li key={i.key} className={i.ok ? "text-foreground" : "text-muted-foreground"}>
                  <span aria-hidden className={i.ok ? "text-emerald-600" : ""}>
                    {i.ok ? "✓" : "○"}
                  </span>{" "}
                  <span className="sr-only">{i.ok ? "Tamam: " : "Eksik: "}</span>
                  {i.ok || i.key === "listed" ? (
                    i.label
                  ) : (
                    <Link
                      href={(i.key === "reference" ? "/freelancer/profile" : "/profil") as Route}
                      className={linkClass}
                    >
                      {i.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            {checklist.readyToList ? (
              <Link href={"/freelancer/profile" as Route} className={`${primaryButton} mt-4`}>
                Profili yayına al
              </Link>
            ) : null}
          </>
        )}

        <p className="tnum mt-4 text-sm text-muted-foreground">
          Referans projeleri: {refCount} / {refLimit}
          {!isPro ? (
            <>
              {" · "}
              <Link href={"/freelancer/pro" as Route} className={linkClass}>
                Pro&apos;yu gör
              </Link>
            </>
          ) : null}
        </p>
      </section>

      <section aria-labelledby="open-requests" className="flex flex-col gap-3">
        <SectionTitle
          id="open-requests"
          action={
            requests.length > 0 ? (
              <Link href={"/freelancer/requests" as Route} className={linkClass}>
                Tümü
              </Link>
            ) : undefined
          }
        >
          Teklif bekleyen talepler
          {openRequests.length > 0 ? <span className="tnum ml-2 text-sm font-normal text-muted-foreground">({openRequests.length})</span> : null}
        </SectionTitle>
        {openRequests.length > 0 ? (
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {openRequests.slice(0, 3).map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-foreground">{r.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {r.counterpartyPublicId ?? r.counterpartyName} · {daysAgo(r.created_at)}
                  </span>
                </span>
                <Link href={`/freelancer/new?request=${r.id}` as Route} className={primaryButton}>
                  Teklif hazırla
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            {listed
              ? "Şu an cevap bekleyen bir talep yok. Bir müşteri senden teklif istediğinde burada görünür."
              : agency
                ? "Ajans profilin yayına girince müşteriler sizden teklif isteyebilir."
                : "Profilin yayına girince müşteriler senden teklif isteyebilir."}
          </p>
        )}
      </section>

      {pendingOffers.length > 0 ? (
        <section aria-labelledby="pending-offers" className="flex flex-col gap-3">
          <SectionTitle id="pending-offers">Cevap bekleyen tekliflerin</SectionTitle>
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {pendingOffers.map((c) => (
              <li key={c.id}>
                <Link href={`/contracts/${c.id}` as Route} className={rowLink}>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground">{c.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">{c.counterpartyName}</span>
                  </span>
                  <span className="shrink-0 text-right text-xs">
                    <span className="tnum block text-sm font-semibold text-foreground">
                      <Money kurus={c.project_amount_kurus} />
                    </span>
                    <span className={c.needsAction ? "font-semibold text-brand" : "text-muted-foreground"}>
                      {c.needsAction?.label ?? "Müşterinin imzası bekleniyor"}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="active-agreements" className="flex flex-col gap-3">
        <SectionTitle
          id="active-agreements"
          action={
            contracts.length > 0 ? (
              <Link href={"/freelancer/contracts" as Route} className={linkClass}>
                Tüm sözleşmeler
              </Link>
            ) : undefined
          }
        >
          Aktif sözleşmeler
        </SectionTitle>
        {activeAgreements.length > 0 ? (
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {activeAgreements.map((c) => (
              <li key={c.id}>
                <Link href={`/contracts/${c.id}` as Route} className={rowLink}>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground">{c.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {c.counterpartyName}
                      {c.due_date ? ` · teslim ${c.due_date}` : ""}
                    </span>
                  </span>
                  <span className="tnum shrink-0 text-xs text-muted-foreground">
                    Revizyon {c.revisions_used}/{c.revisions_included ?? 0}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            Müşteri teklifini imzaladığında sözleşme burada görünür.
          </p>
        )}
      </section>
    </div>
  );
}
