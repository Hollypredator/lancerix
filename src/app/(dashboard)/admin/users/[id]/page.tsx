import type { Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FreelancerAvatar } from "@/components/freelancer-avatar";
import { PageHeading, Panel } from "@/components/page-shell";
import { ProjectRequestCard } from "@/components/project-request-card";
import { requireRole } from "@/lib/auth/session";
import { listingChecklist } from "@/lib/directory/listing-checklist";
import { getProfileDetail, type AdminContractRow } from "@/lib/data/admin-users";
import { formatKurus } from "@/lib/escrow/money";
import { REFERRAL_SOURCE_LABEL, ROLE_LABEL, type ReferralSource } from "@/lib/labels";
import {
  asImageFrame,
  IMAGE_FRAMES,
  mediaUrl,
  parseSocialLinks,
  SOCIAL_KINDS,
} from "@/lib/profile-media";
import { SERVICE_CATALOG } from "@/lib/validations/services";

import { UnlistForm } from "../../profiles/unlist-form";
import { CONTRACT_STATUS_LABEL } from "../../requests/labels";
import { UserNotes } from "./user-notes";
import {
  DeleteAccountForm,
  ProfileEditForm,
  RoleChangeForm,
  SuspensionControl,
} from "./user-management";

const SERVICE_LABEL = new Map<string, string>(
  Object.values(SERVICE_CATALOG).flatMap((c) => c.items.map((i) => [i.value, i.label] as const)),
);

const dateTr = (iso: string) =>
  new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" });

function Badge({ tone, children }: Readonly<{ tone: "ok" | "muted" | "brand" | "bad"; children: React.ReactNode }>) {
  const cls = {
    ok: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
    muted: "bg-muted text-muted-foreground",
    brand: "bg-brand/10 text-brand",
    bad: "bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300",
  }[tone];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>;
}

function ContractList({ title, contracts }: Readonly<{ title: string; contracts: AdminContractRow[] }>) {
  return (
    <Panel title={`${title} (${contracts.length})`}>
      {contracts.length === 0 ? (
        <p className="text-sm text-muted-foreground">Henüz sözleşme yok.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {contracts.map((c) => (
            <li key={c.id} className="py-2.5 first:pt-0 last:pb-0">
              <Link
                href={`/contracts/${c.id}` as Route}
                className="flex items-center justify-between gap-3 text-sm hover:underline"
              >
                <span className="min-w-0">
                  <span className="block truncate text-foreground">{c.title}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {c.reference}
                    {c.product_type !== "AGREEMENT" ? " · eski model" : ""}
                  </span>
                </span>
                <span className="shrink-0 text-right text-xs text-muted-foreground">
                  <span className="block">{CONTRACT_STATUS_LABEL[c.status] ?? c.status}</span>
                  <span className="tnum">{c.created_at.slice(0, 10)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

/**
 * One user as the marketplace sees them. For a freelancer: the public profile
 * (status, checklist, references, links, video), Pro and boosts, incoming
 * requests and contracts. For a client: sent requests and contracts.
 */
export default async function AdminUserDetailPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const session = await requireRole("ADMIN");
  const { id } = await params;
  const p = await getProfileDetail(id);
  if (!p) notFound();

  const isSelf = p.id === session.userId;
  const isFreelancer = p.role === "FREELANCER";
  const isClient = p.role === "CLIENT";
  const now = Date.now();
  const featured = p.featured_until && new Date(p.featured_until).getTime() > now;
  const isPro =
    p.membership?.status === "ACTIVE" ||
    (p.membership?.status === "CANCELED" &&
      p.membership.current_period_end !== null &&
      new Date(p.membership.current_period_end).getTime() > now);
  const links = parseSocialLinks(p.social_links);
  const services = (p.services ?? []).map((s) => SERVICE_LABEL.get(s) ?? s);
  const checklist = listingChecklist({
    headline: p.headline,
    bio: p.bio,
    services: p.services,
    referenceCount: p.references.length,
    isListed: p.is_listed,
  }).items.filter((i) => i.key !== "listed");
  const cover = mediaUrl(p.cover_path);

  return (
    <>
      <PageHeading
        title={p.full_name}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            <Badge tone="muted">{ROLE_LABEL[p.role] ?? p.role}</Badge>
            {isFreelancer && p.is_agency ? (
              <Badge tone="brand">
                Ajans{p.team_size ? ` · ${p.team_size} kişi` : ""}
              </Badge>
            ) : null}
            {isFreelancer ? (
              p.is_listed ? (
                <Badge tone="ok">Yayında</Badge>
              ) : (
                <Badge tone="muted">Yayında değil</Badge>
              )
            ) : null}
            {isPro ? <Badge tone="brand">Pro</Badge> : null}
            {featured ? <Badge tone="brand">Öne çıkan</Badge> : null}
            {p.suspended_at ? <Badge tone="bad">Askıda</Badge> : null}
            <span>{p.email}</span>
            <span className="font-mono text-xs text-muted-foreground">{p.public_id}</span>
            <span className="text-xs text-muted-foreground">{dateTr(p.created_at)} tarihinde katıldı</span>
            {p.referral_source ? (
              <span className="text-xs text-muted-foreground">
                · {REFERRAL_SOURCE_LABEL[p.referral_source as ReferralSource] ?? p.referral_source}
              </span>
            ) : null}
          </span>
        }
        action={
          isFreelancer && p.is_listed ? (
            <Link
              href={`/freelancerlar/${p.public_id}` as Route}
              target="_blank"
              className="inline-flex items-center rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              Herkese açık profil
            </Link>
          ) : undefined
        }
      />

      {isFreelancer ? (
        <>
          <section className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="relative aspect-[5/1] w-full bg-gradient-to-br from-brand/25 via-brand/10 to-transparent">
              {cover ? (
                // eslint-disable-next-line @next/next/no-img-element -- admin preview
                <img src={cover} alt="" className="size-full object-cover" />
              ) : null}
            </div>
            <div className="flex flex-col gap-5 p-6">
              <div className="-mt-14 flex flex-wrap items-end justify-between gap-4">
                <FreelancerAvatar
                  name={p.full_name}
                  path={p.avatar_path}
                  size={80}
                  className="ring-4 ring-card"
                />
                <div className="flex flex-wrap gap-2 text-xs">
                  {checklist.map((c) => (
                    <Badge key={c.key} tone={c.ok ? "ok" : "bad"}>
                      {c.ok ? "✓" : "✗"} {c.label}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-base font-semibold text-foreground">{p.headline ?? "Başlık yok"}</div>
                {p.location ? <div className="text-xs text-muted-foreground">{p.location}</div> : null}
              </div>

              {p.bio ? (
                <p className="max-w-[70ch] text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                  {p.bio}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">Tanıtım yazısı yok.</p>
              )}

              {services.length > 0 || (p.skills ?? []).length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {services.map((s) => (
                    <span key={s} className="rounded-full border border-border px-2.5 py-0.5 text-xs">
                      {s}
                    </span>
                  ))}
                  {(p.skills ?? []).map((s) => (
                    <span key={s} className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                      {s}
                    </span>
                  ))}
                </div>
              ) : null}

              <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-xs text-muted-foreground">Başlangıç fiyatı</dt>
                  <dd className="font-medium">
                    {p.starting_price_kurus ? formatKurus(p.starting_price_kurus) : "-"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Pro üyelik</dt>
                  <dd className="font-medium">
                    {isPro
                      ? p.membership?.current_period_end
                        ? `Aktif · ${dateTr(p.membership.current_period_end)}`
                        : "Aktif"
                      : p.membership
                        ? `Yok (${p.membership.status})`
                        : "Yok"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Öne çıkarma</dt>
                  <dd className="font-medium">
                    {featured ? `${dateTr(p.featured_until!)} tarihine kadar` : "Şu an yok"}
                    <span className="block text-xs font-normal text-muted-foreground">
                      {p.boosts.paid} ödeme
                      {p.boosts.lastPaidAt ? `, son ${dateTr(p.boosts.lastPaidAt)}` : ""}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Yayına alınma</dt>
                  <dd className="font-medium">{p.listed_at ? dateTr(p.listed_at) : "-"}</dd>
                </div>
              </dl>

              {links.length > 0 || p.website_url || p.intro_video_id ? (
                <div className="flex flex-wrap gap-2">
                  {p.website_url ? (
                    <a
                      href={p.website_url}
                      target="_blank"
                      rel="noreferrer noopener nofollow"
                      className="rounded-full bg-muted px-3 py-1 text-xs font-semibold hover:underline"
                    >
                      Web sitesi
                    </a>
                  ) : null}
                  {links.map((l) => (
                    <a
                      key={l.url}
                      href={l.url}
                      target="_blank"
                      rel="noreferrer noopener nofollow"
                      title={l.url}
                      className="rounded-full bg-muted px-3 py-1 text-xs font-semibold hover:underline"
                    >
                      {SOCIAL_KINDS[l.kind].label}
                    </a>
                  ))}
                  {p.intro_video_id ? (
                    <a
                      href={`https://www.youtube.com/watch?v=${p.intro_video_id}`}
                      target="_blank"
                      rel="noreferrer noopener nofollow"
                      className="rounded-full bg-muted px-3 py-1 text-xs font-semibold hover:underline"
                    >
                      Tanıtım videosu
                    </a>
                  ) : null}
                </div>
              ) : null}

              {p.is_listed && !isSelf ? (
                <div className="border-t border-border pt-4">
                  <UnlistForm profileId={p.id} />
                </div>
              ) : null}
            </div>
          </section>

          <Panel title={`Referans projeleri (${p.references.length})`}>
            {p.references.length === 0 ? (
              <p className="text-sm text-muted-foreground">Referans projesi yok.</p>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {p.references.map((r) => {
                  const img = mediaUrl(r.image_path);
                  const frame = asImageFrame(r.image_frame);
                  return (
                    <li key={r.id} className="flex flex-col overflow-hidden rounded-xl border border-border">
                      {img ? (
                        // eslint-disable-next-line @next/next/no-img-element -- admin preview
                        <img src={img} alt="" className="aspect-[4/3] w-full bg-muted object-cover object-top" />
                      ) : (
                        <div className="flex aspect-[4/3] items-center justify-center bg-muted text-xs text-muted-foreground">
                          Görsel yok
                        </div>
                      )}
                      <div className="flex flex-col gap-1 p-3 text-sm">
                        <div className="font-semibold text-foreground">{r.title}</div>
                        <div className="text-xs text-muted-foreground">
                          {[r.year, img && frame !== "none" ? IMAGE_FRAMES[frame] : null]
                            .filter(Boolean)
                            .join(" · ") || "-"}
                        </div>
                        {r.description ? (
                          <p className="line-clamp-3 text-xs text-foreground/80">{r.description}</p>
                        ) : null}
                        {r.url ? (
                          <a
                            href={r.url}
                            target="_blank"
                            rel="noreferrer noopener nofollow"
                            className="truncate text-xs font-semibold text-brand underline underline-offset-4"
                          >
                            {r.url.replace(/^https?:\/\//, "")}
                          </a>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <Panel title={`Gelen teklif talepleri (${p.requestsAsFreelancer.length})`}>
            {p.requestsAsFreelancer.length === 0 ? (
              <p className="text-sm text-muted-foreground">Henüz talep gelmedi.</p>
            ) : (
              <div className="flex flex-col gap-4">
                {p.requestsAsFreelancer.map((r) => (
                  <ProjectRequestCard key={r.id} request={r} counterpartyLabel="Müşteri" />
                ))}
              </div>
            )}
          </Panel>

          <ContractList title="Sözleşmeleri" contracts={p.contractsAsFreelancer} />
        </>
      ) : null}

      {isClient ? (
        <>
          {p.headline || p.bio ? (
            <Panel title="Profil">
              {p.headline ? <div className="font-semibold text-foreground">{p.headline}</div> : null}
              {p.bio ? (
                <p className="mt-2 max-w-[70ch] text-sm whitespace-pre-line text-foreground/90">{p.bio}</p>
              ) : null}
            </Panel>
          ) : null}

          <Panel title={`Gönderdiği teklif talepleri (${p.requestsAsClient.length})`}>
            {p.requestsAsClient.length === 0 ? (
              <p className="text-sm text-muted-foreground">Henüz kimseden teklif istemedi.</p>
            ) : (
              <div className="flex flex-col gap-4">
                {p.requestsAsClient.map((r) => (
                  <ProjectRequestCard key={r.id} request={r} counterpartyLabel="Freelancer" />
                ))}
              </div>
            )}
          </Panel>

          <ContractList title="Sözleşmeleri" contracts={p.contractsAsClient} />
        </>
      ) : null}

      {!isSelf ? (
        <Panel title="Hesap Yönetimi">
          <div className="flex flex-col gap-6">
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Ad Soyad</p>
              <ProfileEditForm profileId={p.id} fullName={p.full_name} />
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Rol</p>
              <RoleChangeForm profileId={p.id} currentRole={p.role} />
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Askıya Alma</p>
              <p className="mb-2 text-xs text-muted-foreground">
                Askıdaki freelancer listede görünmez; askıdaki hiç kimse yeni sözleşme başlatamaz.
              </p>
              <SuspensionControl
                profileId={p.id}
                suspendedAt={p.suspended_at}
                suspensionReason={p.suspension_reason}
              />
            </div>
            <div className="border-t border-dashed border-border pt-4">
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Tehlikeli Bölge</p>
              <DeleteAccountForm profileId={p.id} publicId={p.public_id} />
            </div>
          </div>
        </Panel>
      ) : null}

      <Panel title="Admin Notları">
        <UserNotes profileId={p.id} notes={p.notes} />
      </Panel>
    </>
  );
}
