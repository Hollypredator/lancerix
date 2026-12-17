import type { Metadata, Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProfileRequestForm } from "@/app/freelancerlar/request-form";
import { DeviceFrame } from "@/components/device-frame";
import { FoundingPill, WithFoundingMark } from "@/components/founding-badge";
import { FreelancerAvatar } from "@/components/freelancer-avatar";
import { optionalSession } from "@/lib/auth/session";
import { getAgencyInfo, getFreelancerProfile } from "@/lib/data/freelancers";
import { servicePath } from "@/lib/directory/service-pages";
import { formatKurus } from "@/lib/escrow/money";
import {
  asImageFrame,
  mediaUrl,
  SOCIAL_KINDS,
  socialLinkText,
  youtubeEmbedUrl,
} from "@/lib/profile-media";
import { appUrl } from "@/lib/env.server";
import { profileJsonLd } from "@/lib/directory/profile-json-ld";
import { socialMetadata } from "@/lib/seo";
import { SERVICE_CATALOG } from "@/lib/validations/services";

export const revalidate = 60;

const SERVICE_LABEL = new Map<string, string>(
  Object.values(SERVICE_CATALOG).flatMap((c) =>
    c.items.map((i) => [i.value, i.label] as const),
  ),
);

export async function generateMetadata({
  params,
}: Readonly<{ params: Promise<{ publicId: string }> }>): Promise<Metadata> {
  const { publicId } = await params;
  const f = await getFreelancerProfile(publicId);
  if (!f) return { title: "Profil bulunamadı - Lancerix" };
  const title = `${f.fullName}${f.headline ? `, ${f.headline}` : ""} | Lancerix`;
  const description = (f.bio ?? "").slice(0, 155);
  const path = `/freelancerlar/${f.publicId}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    ...socialMetadata({ title, description, path }),
  };
}

export default async function FreelancerPage({
  params,
}: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const { publicId } = await params;
  const f = await getFreelancerProfile(publicId);
  if (!f) notFound();
  const [session, agency] = await Promise.all([optionalSession(), getAgencyInfo(f.publicId)]);
  const services = f.services.flatMap((value) => {
    const label = SERVICE_LABEL.get(value);
    return label ? [{ value, label }] : [];
  });

  const cover = mediaUrl(f.coverPath);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: profileJsonLd({
            origin: appUrl(),
            publicId: f.publicId,
            name: f.fullName,
            headline: f.headline,
            bio: f.bio,
            image: mediaUrl(f.avatarPath),
            isAgency: Boolean(agency),
          }),
        }}
      />
      <article className="flex flex-col gap-8 overflow-hidden rounded-2xl border border-zinc-200 bg-white pb-6 sm:pb-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div>
          <div
            className="relative aspect-[3/1] w-full bg-cover bg-center"
            style={{ backgroundImage: "url(/covers/default.svg)" }}
          >
            {cover ? (
              <Image
                src={cover}
                alt=""
                fill
                priority
                sizes="(min-width: 1024px) 800px, 100vw"
                className="object-cover"
              />
            ) : null}
          </div>
          <div className="px-6 sm:px-8">
            <div className="relative z-10 -mt-12 flex items-end justify-between gap-3">
              <WithFoundingMark founding={f.foundingNumber !== null} size={96}>
                <FreelancerAvatar
                  name={f.fullName}
                  path={f.avatarPath}
                  size={96}
                  priority
                  className="ring-4 ring-white dark:ring-zinc-900"
                />
              </WithFoundingMark>
              <Link
                href={(agency ? "/ajanslar" : "/freelancerlar") as Route}
                className="pb-1 text-xs font-semibold text-brand"
              >
                {agency ? "← Tüm ajanslar" : "← Tüm freelancer'lar"}
              </Link>
            </div>
            <h1 className="mt-3 flex items-center gap-2 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              {f.fullName}
              {f.isPro ? (
                <span className="rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                  Pro
                </span>
              ) : null}
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {[f.headline, f.location].filter(Boolean).join(", ")}
              {f.completedContracts > 0
                ? `, ${f.completedContracts} tamamlanan iş`
                : ""}
            </p>
            {agency ? (
              <p className="mt-3 inline-flex rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                Ajans{agency.teamSize ? ` · ${agency.teamSize} kişi` : ""}
              </p>
            ) : null}
            {f.foundingNumber !== null ? (
              <FoundingPill className="mt-3" />
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-8 px-6 sm:px-8">
          {f.bio ? (
            <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
              {f.bio}
            </p>
          ) : null}

          {services.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {services.map((s) => (
                <li key={s.value}>
                  <Link
                    href={servicePath(s.value) as Route}
                    className="block rounded-full border border-zinc-200 px-3 py-1 text-xs text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}

          {f.socialLinks.length > 0 || f.websiteUrl ? (
            <ul className="flex flex-wrap gap-2">
              {f.websiteUrl ? (
                <li>
                  <a
                    href={f.websiteUrl}
                    target="_blank"
                    rel="noreferrer noopener nofollow"
                    className="inline-flex rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-800 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200"
                  >
                    Web sitesi
                  </a>
                </li>
              ) : null}
              {f.socialLinks.map((l) => (
                <li key={l.url}>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noreferrer noopener nofollow"
                    title={socialLinkText(l)}
                    className="inline-flex rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-800 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200"
                  >
                    {l.kind === "other"
                      ? socialLinkText(l)
                      : SOCIAL_KINDS[l.kind].label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}

          {f.introVideoId ? (
            <section>
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Tanıtım videosu
              </h2>
              <div className="mt-3 aspect-video overflow-hidden rounded-xl bg-black">
                <iframe
                  src={youtubeEmbedUrl(f.introVideoId)}
                  title={`${f.fullName} tanıtım videosu`}
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="size-full"
                />
              </div>
            </section>
          ) : null}

          <section>
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Referans projeleri
            </h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {f.references.map((r) => {
                const img = mediaUrl(r.image_path);
                return (
                  <li
                    key={r.title + (r.year ?? "")}
                    className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700"
                  >
                    {img ? (
                      <DeviceFrame
                        src={img}
                        alt={r.title}
                        frame={asImageFrame(r.image_frame)}
                      />
                    ) : null}
                    <div className="flex flex-1 flex-col gap-1.5 p-4">
                      <div className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                        {r.title}
                      </div>
                      {r.year ? (
                        <div className="text-xs text-zinc-500">{r.year}</div>
                      ) : null}
                      {r.description ? (
                        <p className="text-sm text-zinc-700 dark:text-zinc-300">
                          {r.description}
                        </p>
                      ) : null}
                      {r.url ? (
                        <a
                          href={r.url}
                          target="_blank"
                          rel="noreferrer noopener nofollow"
                          className="mt-auto text-xs font-semibold text-brand underline underline-offset-4"
                        >
                          Projeyi aç
                        </a>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </article>

      <aside className="flex h-fit flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
          Teklif iste
        </h2>
        {f.startingPriceKurus ? (
          <p className="text-sm text-zinc-700 dark:text-zinc-300">
            Başlangıç fiyatı:{" "}
            <span className="font-semibold">
              {formatKurus(f.startingPriceKurus)}
            </span>
            <span className="block text-xs text-zinc-500">
              Teklif değildir, kapsama göre değişir.
            </span>
          </p>
        ) : null}
        <p className="text-xs text-zinc-500">
          Talebin yalnızca {f.fullName} {agency ? "ajansına" : "kişisine"} gider.
          Fiyat ve süreyi {agency ? "ajans" : "o"} yanıtlar, sonra sözleşme hazırlanır.
        </p>

        {session?.role === "CLIENT" ? (
          <ProfileRequestForm publicId={f.publicId} />
        ) : session ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Teklif istemek için müşteri hesabı gerekir.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            <Link
              href={`/login?next=/freelancerlar/${f.publicId}`}
              className="rounded-xl bg-brand px-4 py-2.5 text-center text-sm font-semibold text-brand-foreground"
            >
              Giriş yap, teklif iste
            </Link>
            <Link
              href={`/register?next=/freelancerlar/${f.publicId}`}
              className="text-center text-xs font-semibold text-brand"
            >
              Hesabın yok mu? Kaydol
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
