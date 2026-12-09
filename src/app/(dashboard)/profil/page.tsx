import type { Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  AccountForm,
  PublicProfileForm,
} from "@/app/(dashboard)/profil/profile-form";
import { PageHeading, Panel } from "@/components/page-shell";
import { ProfileCard } from "@/components/profile-card";
import { requireSession } from "@/lib/auth/session";
import { getMyProfile, getPublicProfile } from "@/lib/data/profile";

/**
 * Hesap & Ayarlar. Everyone gets the account section; freelancers and clients
 * also edit the public half of their profile here. Payment is off-platform,
 * so the old Faturalandırma (TCKN/IBAN) form is no longer shown.
 */
export default async function MyProfilePage() {
  const session = await requireSession();
  const isAdmin = session.role === "ADMIN";
  const [mine, publicView] = await Promise.all([
    getMyProfile(session.userId),
    isAdmin ? Promise.resolve(null) : getPublicProfile(session.publicId),
  ]);
  if (!isAdmin && !publicView) notFound();

  const isFreelancer = mine.role === "FREELANCER";
  const publicHref = (
    isFreelancer
      ? `/freelancerlar/${session.publicId}`
      : `/profile/${session.publicId}`
  ) as Route;

  return (
    <>
      <PageHeading
        title="Hesap & Ayarlar"
        subtitle={
          isAdmin
            ? "Yönetici hesabının bilgileri."
            : "Hesap bilgilerin ve başkalarının gördüğü profilin."
        }
        action={
          isAdmin || (isFreelancer && !mine.is_listed) ? undefined : (
            <Link
              href={publicHref}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted active:scale-[0.98]"
            >
              Herkese açık sayfayı aç
            </Link>
          )
        }
      />

      <Panel title="Hesap bilgileri">
        <AccountForm
          fullName={mine.full_name}
          email={session.email}
          publicId={session.publicId}
        />
      </Panel>

      {!isAdmin && publicView ? (
        <>
          <Panel title="Profili düzenle">
            {isFreelancer ? (
              <p className="mb-5 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
                Fotoğraf, kapak, referans projeleri, bağlantılar ve tanıtım
                videosu{" "}
                <Link
                  href="/freelancer/profile"
                  className="font-semibold text-brand underline underline-offset-4"
                >
                  Profilim
                </Link>{" "}
                sayfasında.
              </p>
            ) : null}
            <PublicProfileForm
              headline={mine.headline}
              bio={mine.bio}
              skills={mine.skills ?? []}
              services={mine.services ?? []}
              location={mine.location}
              websiteUrl={mine.website_url}
              isFreelancer={isFreelancer}
            />
          </Panel>

          {isFreelancer ? null : (
            <Panel title="Başkaları böyle görüyor">
              <ProfileCard profile={publicView} />
            </Panel>
          )}
        </>
      ) : null}
    </>
  );
}
