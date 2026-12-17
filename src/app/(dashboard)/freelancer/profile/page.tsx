import Link from "next/link";
import type { Route } from "next";

import { FreelancerAvatar } from "@/components/freelancer-avatar";
import { PageHeading, Panel } from "@/components/page-shell";
import { PurchaseDisclosure } from "@/components/purchase-disclosure";
import { requireRole } from "@/lib/auth/session";
import { listingChecklist } from "@/lib/directory/listing-checklist";
import {
  COVER_PRESETS,
  IMAGE_FRAMES,
  asImageFrame,
  coverPresetPath,
  mediaUrl,
  parseSocialLinks,
  SOCIAL_KINDS,
} from "@/lib/profile-media";
import { createClient } from "@/lib/supabase/server";
import { SERVICE_LABEL } from "@/lib/validations/services";
import {
  FREE_REFERENCE_LIMIT,
  PRO_REFERENCE_LIMIT,
} from "@/lib/validations/directory";

import {
  boostProfile,
  deleteReference,
  removeProfilePhoto,
  setCoverPreset,
  setListed,
  setReferenceShowcase,
} from "./actions";
import { IntroVideoForm, PhotoForm, SocialLinksForm } from "./media-forms";
import { KindForm } from "./kind-form";
import { PriceForm } from "./price-form";
import { ReferenceForm } from "./reference-form";

const BOOST_NOTICE: Record<string, string> = {
  ok: "Ödeme alındı. Profilin birkaç dakika içinde öne çıkanlarda görünür.",
  full: "Öne çıkan slotları şu an dolu. Süresi bitince tekrar dene.",
  unlisted: "Öne çıkarmak için önce profilini yayına al.",
  error: "Öne çıkarma başlatılamadı. Biraz sonra tekrar dene.",
  mock: "Test ortamı: ödeme ürünü tanımlı değil, ödeme yapılmadı.",
};

const LISTED_NOTICE: Record<string, string> = {
  on: "Profilin yayında. Müşteriler seni listede görebilir.",
  off: "Profilin yayından kaldırıldı.",
  incomplete:
    "Profil yayına alınamadı. Kısa başlık, en az 20 karakterlik tanıtım, bir uzmanlık ve bir referans projesi gerekir.",
};

export default async function FreelancerProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ boost?: string; listed?: string }>;
}) {
  const sp = await searchParams;
  const notice =
    (sp.boost && BOOST_NOTICE[sp.boost]) ||
    (sp.listed && LISTED_NOTICE[sp.listed]);
  const session = await requireRole("FREELANCER");
  const supabase = await createClient();

  const [{ data: me }, { data: refs }, { data: membership }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select(
          "full_name, is_agency, team_size, headline, bio, services, is_listed, featured_until, starting_price_kurus, avatar_path, cover_path, intro_video_id, social_links",
        )
        .eq("id", session.userId)
        .single(),
      supabase
        .from("profile_references")
        .select("id, title, url, year, image_path, image_frame, showcase_service")
        .eq("freelancer_id", session.userId)
        .order("sort", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("freelancer_memberships")
        .select("status, current_period_end")
        .eq("freelancer_id", session.userId)
        .maybeSingle(),
    ]);

  const references = refs ?? [];
  const myServices = me?.services ?? [];
  const isPro =
    membership?.status === "ACTIVE" ||
    (membership?.status === "CANCELED" &&
      membership.current_period_end !== null &&
      new Date(membership.current_period_end) > new Date());
  const limit = isPro ? PRO_REFERENCE_LIMIT : FREE_REFERENCE_LIMIT;
  const featured =
    me?.featured_until && new Date(me.featured_until) > new Date();

  const { items, readyToList: ready } = listingChecklist({
    headline: me?.headline ?? null,
    bio: me?.bio ?? null,
    services: me?.services ?? null,
    referenceCount: references.length,
    isListed: me?.is_listed === true,
  });
  const checklist = items.filter((i) => i.key !== "listed");
  const socialLinks = parseSocialLinks(me?.social_links);

  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        title={me?.is_agency ? "Ajans Profili" : "Profilim"}
        subtitle={
          me?.is_agency
            ? "Ajansının yaptığı işleri ekle, profili yayına al. Müşteriler ajansını vitrinden seçip teklif ister."
            : "Referans projelerini ekle, profilini yayına al. Müşteriler seni listeden seçip teklif ister."
        }
      />

      {notice ? (
        <p className="rounded-xl border border-border bg-muted/40 p-3 text-sm">
          {notice}
        </p>
      ) : null}

      <Panel title="Yayın durumu">
        <p className="text-sm text-muted-foreground">
          {me?.is_listed
            ? featured
              ? `Yayındasın ve öne çıkıyorsun (${new Date(me.featured_until!).toLocaleDateString("tr-TR")} tarihine kadar).`
              : "Profilin yayında."
            : "Profilin henüz yayında değil."}
        </p>
        <ul className="mt-3 flex flex-col gap-1.5 text-sm">
          {checklist.map((c) => (
            <li
              key={c.label}
              className={c.ok ? "text-foreground" : "text-muted-foreground"}
            >
              {c.ok ? "Tamam" : "Eksik"}: {c.label}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-3">
          <form action={setListed}>
            <input
              type="hidden"
              name="listed"
              value={me?.is_listed ? "false" : "true"}
            />
            <button
              type="submit"
              disabled={!me?.is_listed && !ready}
              className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground disabled:opacity-50"
            >
              {me?.is_listed ? "Yayından kaldır" : "Profili yayına al"}
            </button>
          </form>
          {me?.is_listed ? (
            <Link
              href={`/freelancerlar/${session.publicId}` as Route}
              className="rounded-xl border border-border px-4 py-2 text-sm font-semibold"
            >
              Herkese açık sayfa
            </Link>
          ) : null}
        </div>
        {me?.is_listed ? (
          <form
            action={boostProfile}
            className="mt-6 flex flex-col items-start gap-4 border-t border-border pt-6"
          >
            <PurchaseDisclosure kind="boost" />
            <button
              type="submit"
              className="rounded-xl border border-border px-4 py-2 text-sm font-semibold"
            >
              Öne çıkar (7 gün)
            </button>
          </form>
        ) : null}
        <p className="mt-3 text-xs text-muted-foreground">
          Başlık, tanıtım ve uzmanlıkları{" "}
          <Link
            href="/profil"
            className="font-semibold text-brand underline underline-offset-4"
          >
            Hesap
          </Link>{" "}
          sayfasından düzenlersin.
        </p>
      </Panel>

      <Panel title="Freelancer mısın, ajans mı?">
        <p className="mb-4 text-sm text-muted-foreground">
          Freelancer&apos;lar ve ajanslar ayrı listelenir. Referans, teklif ve
          sözleşme ikisinde de aynı çalışır.
        </p>
        <KindForm
          isAgency={me?.is_agency === true}
          teamSize={me?.team_size ?? null}
        />
      </Panel>

      <Panel title={me?.is_agency ? "Logo ve kapak görseli" : "Profil ve kapak fotoğrafı"}>
        <div className="flex flex-col gap-8">
          <div className="flex flex-wrap items-start gap-6">
            <div className="flex flex-col items-center gap-2">
              <FreelancerAvatar
                name={me?.full_name ?? ""}
                path={me?.avatar_path}
                size={88}
              />
              {me?.avatar_path ? (
                <form action={removeProfilePhoto}>
                  <input type="hidden" name="kind" value="avatar" />
                  <button
                    type="submit"
                    className="text-xs font-semibold text-muted-foreground underline"
                  >
                    Kaldır
                  </button>
                </form>
              ) : null}
            </div>
            <PhotoForm kind="avatar" />
          </div>

          <div className="flex flex-col gap-3 border-t border-border pt-6">
            <div className="text-sm font-medium">Kapak fotoğrafı</div>
            {mediaUrl(me?.cover_path) ? (
              <div className="flex flex-col gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- panel preview */}
                <img
                  src={mediaUrl(me?.cover_path)!}
                  alt=""
                  className="aspect-[3/1] w-full max-w-xl rounded-xl object-cover"
                />
                <form action={removeProfilePhoto}>
                  <input type="hidden" name="kind" value="cover" />
                  <button
                    type="submit"
                    className="text-xs font-semibold text-muted-foreground underline"
                  >
                    Kapağı kaldır
                  </button>
                </form>
              </div>
            ) : null}
            <div className="flex flex-col gap-2">
              <div className="text-xs font-medium text-muted-foreground">
                Ya da hazır bir kapak seç
              </div>
              <ul className="grid max-w-xl grid-cols-2 gap-2 sm:grid-cols-3">
                {COVER_PRESETS.map((p) => {
                  const selected = me?.cover_path === coverPresetPath(p.id);
                  return (
                    <li key={p.id}>
                      <form action={setCoverPreset}>
                        <input type="hidden" name="preset" value={p.id} />
                        <button
                          type="submit"
                          aria-pressed={selected}
                          className={
                            "group relative block w-full overflow-hidden rounded-lg border-2 transition-colors " +
                            (selected
                              ? "border-brand"
                              : "border-transparent hover:border-border")
                          }
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element -- static preset thumbnail */}
                          <img
                            src={`/covers/preset-${p.id}.webp`}
                            alt=""
                            loading="lazy"
                            className="aspect-[3/1] w-full object-cover"
                          />
                          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2 pt-4 pb-1 text-left text-[11px] font-semibold text-white">
                            {p.label}
                            {selected ? " ✓" : ""}
                          </span>
                        </button>
                      </form>
                    </li>
                  );
                })}
              </ul>
            </div>
            <PhotoForm kind="cover" />
          </div>
        </div>
      </Panel>

      <Panel title="Tanıtım videosu">
        <p className="mb-4 text-sm text-muted-foreground">
          İsteğe bağlı. Kendini anlattığın bir YouTube videosu profilinde
          gösterilir; video YouTube&apos;da kalır.
        </p>
        <IntroVideoForm
          defaultValue={
            me?.intro_video_id
              ? `https://www.youtube.com/watch?v=${me.intro_video_id}`
              : ""
          }
        />
      </Panel>

      <Panel title="Bağlantılar">
        <p className="mb-4 text-sm text-muted-foreground">
          Portfolyonun olduğu yerler: Behance, Dribbble, Instagram, LinkedIn...
          Profilinde tanıtımının altında görünür.
        </p>
        {socialLinks.length > 0 ? (
          <ul className="mb-4 flex flex-wrap gap-2">
            {socialLinks.map((l) => (
              <li
                key={l.url}
                className="rounded-full border border-border px-3 py-1 text-xs"
              >
                {SOCIAL_KINDS[l.kind].label}
              </li>
            ))}
          </ul>
        ) : null}
        <SocialLinksForm
          defaultValue={socialLinks.map((l) => l.url).join("\n")}
        />
      </Panel>

      <Panel title="Başlangıç fiyatı">
        <p className="mb-4 text-sm text-muted-foreground">
          İsteğe bağlı. Müşteri profilinde &quot;başlangıç fiyatı&quot; olarak
          görür; teklif değildir, gerçek fiyat teklif yazışmasında belirlenir.
        </p>
        <PriceForm
          defaultValue={
            me?.starting_price_kurus
              ? new Intl.NumberFormat("tr-TR", {
                  minimumFractionDigits: 2,
                }).format(me.starting_price_kurus / 100)
              : ""
          }
        />
      </Panel>

      <Panel title={`${me?.is_agency ? "Portföy" : "Referans projeleri"} (${references.length}/${limit})`}>
        {references.length > 0 && myServices.length > 0 ? (
          <p className="mb-4 text-xs text-muted-foreground">
            Her uzmanlık alanın için en iyi işini yıldızla. Dizinde ve ana
            sayfada o alanda önce yıldızlı işin görünür. Bir alana tek iş
            yıldızlanır; başkasını seçersen yıldız ona geçer.
          </p>
        ) : null}
        {references.length > 0 ? (
          <ul className="mb-6 flex flex-col gap-2">
            {references.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"
              >
                <div className="flex min-w-0 items-center gap-3 text-sm">
                  {mediaUrl(r.image_path) ? (
                    // eslint-disable-next-line @next/next/no-img-element -- small panel thumbnail
                    <img
                      src={mediaUrl(r.image_path)!}
                      alt=""
                      className="h-12 w-16 shrink-0 rounded-md object-cover"
                    />
                  ) : null}
                  <div className="min-w-0">
                    <div className="font-semibold">{r.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {r.year ?? "Yıl yok"}
                      {r.image_path && asImageFrame(r.image_frame) !== "none"
                        ? ` · ${IMAGE_FRAMES[asImageFrame(r.image_frame)]}`
                        : ""}
                      {r.url ? ` · ${r.url}` : ""}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {myServices.length > 0 ? (
                    <form
                      action={setReferenceShowcase}
                      className="flex items-center gap-1.5"
                    >
                      <input type="hidden" name="id" value={r.id} />
                      <label className="sr-only" htmlFor={`showcase-${r.id}`}>
                        Vitrin işi olduğu uzmanlık alanı
                      </label>
                      <select
                        id={`showcase-${r.id}`}
                        name="service"
                        defaultValue={
                          r.showcase_service &&
                          myServices.includes(r.showcase_service)
                            ? r.showcase_service
                            : ""
                        }
                        className="max-w-44 rounded-lg border border-border bg-background px-2 py-1 text-xs"
                      >
                        <option value="">☆ Vitrinde değil</option>
                        {myServices.map((s) => (
                          <option key={s} value={s}>
                            ★ {SERVICE_LABEL[s] ?? s} vitrini
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        className="text-xs font-semibold text-brand underline"
                      >
                        Kaydet
                      </button>
                    </form>
                  ) : null}
                  <form action={deleteReference}>
                    <input type="hidden" name="id" value={r.id} />
                    <button
                      type="submit"
                      className="text-xs font-semibold text-muted-foreground underline"
                    >
                      Sil
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mb-6 text-sm text-muted-foreground">
            Henüz referans projesi yok. Yaptığın işlerden birini ekleyerek
            başla.
          </p>
        )}
        {references.length < limit ? (
          <ReferenceForm />
        ) : (
          <p className="text-sm text-muted-foreground">
            {isPro
              ? "Referans sınırına ulaştın."
              : "Ücretsiz pakette 3 referans projesi eklenebilir. Daha fazlası için Pro'ya geç."}
          </p>
        )}
      </Panel>
    </div>
  );
}
