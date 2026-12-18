import type { Route } from "next";
import Link from "next/link";

import { FreelancerAvatar } from "@/components/freelancer-avatar";
import { EmptyState, PageHeading } from "@/components/page-shell";
import { requireRole } from "@/lib/auth/session";
import {
  isProState,
  listFreelancerProfiles,
  PRO_STATE_LABEL,
  type ProfileFilter,
  type ProfileKind,
} from "@/lib/data/admin-marketplace";
import { SERVICE_CATALOG } from "@/lib/validations/services";

import { UnlistForm } from "./unlist-form";

const FILTERS: { key: ProfileFilter; label: string }[] = [
  { key: "listed", label: "Yayında" },
  { key: "featured", label: "Öne çıkan" },
  { key: "pro", label: "Pro" },
  { key: "unlisted", label: "Yayında değil" },
  { key: "all", label: "Tümü" },
];

const KINDS: { key: ProfileKind; label: string }[] = [
  { key: "all", label: "Hepsi" },
  { key: "freelancer", label: "Freelancer" },
  { key: "agency", label: "Ajans" },
];

const SERVICE_LABEL = new Map<string, string>(
  Object.values(SERVICE_CATALOG).flatMap((c) =>
    c.items.map((i) => [i.value, i.label] as const),
  ),
);

const dateTr = (iso: string) =>
  new Date(iso).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/**
 * Profile moderation. Every listed profile is public, so this is where an
 * admin checks new ones and takes down anything that does not belong.
 */
export default async function AdminProfilesPage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ durum?: string; tur?: string }> }>) {
  await requireRole("ADMIN");
  const { durum, tur } = await searchParams;
  const filter: ProfileFilter = FILTERS.some((f) => f.key === durum)
    ? (durum as ProfileFilter)
    : "listed";
  const kind: ProfileKind = KINDS.some((k) => k.key === tur)
    ? (tur as ProfileKind)
    : "all";
  const rows = await listFreelancerProfiles(filter, 200, kind);
  const now = Date.now();

  return (
    <>
      <PageHeading
        title="Freelancer ve Ajans Profilleri"
        subtitle="Yayındaki profilleri kontrol et. Uygunsuz bir profili yayından kaldır; tekrarlarsa hesabı Kullanıcılar sayfasından askıya al."
      />

      <nav className="-mb-px flex items-center gap-1 overflow-x-auto border-b border-border">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={`/admin/profiles?durum=${f.key}&tur=${kind}` as Route}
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

      <nav aria-label="Profil türü" className="flex items-center gap-2">
        {KINDS.map((k) => (
          <Link
            key={k.key}
            href={`/admin/profiles?durum=${filter}&tur=${k.key}` as Route}
            aria-current={kind === k.key ? "page" : undefined}
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              kind === k.key
                ? "border-foreground bg-foreground text-background"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {k.label}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <EmptyState
          title="Profil yok"
          description="Bu filtrede gösterilecek profil yok."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((p) => {
            const featured =
              p.featuredUntil && new Date(p.featuredUntil).getTime() > now;
            const services = p.services
              .map((s) => SERVICE_LABEL.get(s))
              .filter((s): s is string => Boolean(s))
              .slice(0, 3);
            return (
              <li
                key={p.id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border bg-card p-4"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <FreelancerAvatar
                    name={p.fullName}
                    path={p.avatarPath}
                    size={44}
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                      {p.fullName}
                      {p.isAgency ? (
                        <span className="rounded-full border border-brand/40 px-2 py-0.5 text-[11px] font-semibold text-brand">
                          Ajans
                          {p.teamSize ? ` · ${p.teamSize} kişi` : ""}
                        </span>
                      ) : null}
                      {p.isListed ? (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                          Yayında
                        </span>
                      ) : (
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                          Yayında değil
                        </span>
                      )}
                      {isProState(p.proState) ? (
                        <span className="rounded-full bg-foreground px-2 py-0.5 text-[11px] font-semibold text-background">
                          Pro
                        </span>
                      ) : null}
                      {featured ? (
                        <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand">
                          Öne çıkan
                        </span>
                      ) : null}
                      {p.suspendedAt ? (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
                          Askıda
                        </span>
                      ) : null}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {p.headline ?? "Başlık yok"}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {services.length > 0 ? `${services.join(", ")} · ` : ""}
                      {p.referenceCount} referans ·{" "}
                      {p.listedAt
                        ? `yayında: ${dateTr(p.listedAt)}`
                        : `kayıt: ${dateTr(p.createdAt)}`}
                    </div>
                    {p.proState !== "none" || p.boostsPaid > 0 ? (
                      <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
                        {p.proState !== "none" ? (
                          <span
                            className={`rounded-md border px-2 py-0.5 ${
                              isProState(p.proState)
                                ? "border-emerald-300 text-emerald-800 dark:border-emerald-800 dark:text-emerald-300"
                                : p.proState === "past_due"
                                  ? "border-rose-300 text-rose-800 dark:border-rose-800 dark:text-rose-300"
                                  : "border-border text-muted-foreground"
                            }`}
                          >
                            {PRO_STATE_LABEL[p.proState]}
                            {p.membership?.currentPeriodEnd &&
                            p.proState !== "pending"
                              ? ` · dönem sonu ${dateTr(p.membership.currentPeriodEnd)}`
                              : ""}
                          </span>
                        ) : null}
                        {p.boostsPaid > 0 ? (
                          <span className="rounded-md border border-border px-2 py-0.5 text-muted-foreground">
                            {p.boostsPaid} öne çıkarma satın aldı
                            {p.lastBoostAt
                              ? ` · son ${dateTr(p.lastBoostAt)}`
                              : ""}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-3 text-xs font-semibold">
                    {p.isListed ? (
                      <Link
                        href={`/freelancerlar/${p.publicId}` as Route}
                        target="_blank"
                        className="text-brand underline underline-offset-4"
                      >
                        Profili aç
                      </Link>
                    ) : null}
                    <Link
                      href={`/admin/users/${p.id}` as Route}
                      className="text-muted-foreground underline underline-offset-4"
                    >
                      Hesap
                    </Link>
                  </div>
                  {p.isListed ? <UnlistForm profileId={p.id} /> : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
