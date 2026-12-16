import type { Metadata } from "next";
import type { Route } from "next";
import { Store } from "lucide-react";
import Link from "next/link";

import { signOut } from "@/app/(auth)/actions";
import { Sidebar, type NavItem } from "@/components/dashboard-nav";
import { PublicIdBadge } from "@/components/public-id-badge";
import { isAgencyAccount, requireSession, type UserRole } from "@/lib/auth/session";

/** Every page behind this layout is one signed-in user's own data -- never a
 * page for a search result to send a stranger to. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Marketplace-only navigation (docs/designs/lancerix-freelancer-pazar-yeri-v2.md).
// The seal, tahkim, security and escrow screens still exist at their URLs but
// are not surfaced here: they are out of scope and not marketed.
const FREELANCER_NAV: readonly NavItem[] = [
  {
    href: "/freelancer" as Route,
    label: "Genel Bakış",
    icon: "layout-dashboard",
    section: "ÇALIŞMA ALANI",
  },
  {
    href: "/freelancer/profile" as Route,
    label: "Profilim",
    icon: "briefcase",
  },
  {
    href: "/freelancer/requests" as Route,
    label: "Gelen Talepler",
    icon: "inbox",
  },
  {
    href: "/freelancer/contracts" as Route,
    label: "Sözleşmeler",
    icon: "file-text",
  },
  {
    href: "/freelancer/pro" as Route,
    label: "Pro Üyelik",
    icon: "trending-up",
    section: "ÜYELİK",
  },
  { href: "/profil" as Route, label: "Hesap & Ayarlar", icon: "user" },
];

// An agency is a FREELANCER account with is_agency: same screens, its own words.
const AGENCY_NAV: readonly NavItem[] = [
  {
    href: "/freelancer" as Route,
    label: "Genel Bakış",
    icon: "layout-dashboard",
    section: "AJANS PANELİ",
  },
  {
    href: "/freelancer/profile" as Route,
    label: "Ajans Profili",
    icon: "briefcase",
  },
  {
    href: "/freelancer/requests" as Route,
    label: "Gelen Talepler",
    icon: "inbox",
  },
  {
    href: "/freelancer/contracts" as Route,
    label: "Sözleşmeler",
    icon: "file-text",
  },
  { href: "/ajanslar" as Route, label: "Ajans Vitrini", icon: "globe" },
  {
    href: "/freelancer/pro" as Route,
    label: "Ajans Üyeliği",
    icon: "trending-up",
    section: "ÜYELİK",
  },
  { href: "/profil" as Route, label: "Hesap & Ayarlar", icon: "user" },
];

const CLIENT_NAV: readonly NavItem[] = [
  {
    href: "/client" as Route,
    label: "Genel Bakış",
    icon: "layout-dashboard",
    section: "ÇALIŞMA ALANI",
  },
  { href: "/freelancerlar" as Route, label: "Freelancer Bul", icon: "search" },
  {
    href: "/client/requests" as Route,
    label: "Tekliflerim",
    icon: "user-plus",
  },
  {
    href: "/client/contracts" as Route,
    label: "Sözleşmeler",
    icon: "file-text",
  },
  {
    href: "/profil" as Route,
    label: "Hesap & Ayarlar",
    icon: "user",
    section: "HESAP",
  },
];

// Marketplace administration only. The legacy QA, seal, dispute, invoice and
// security admin screens redirect to /admin (src/lib/legacy-panel-redirects.ts).
const ADMIN_NAV: readonly NavItem[] = [
  {
    href: "/admin" as Route,
    label: "Yönetici Masası",
    icon: "layout-dashboard",
    section: "YÖNETİM",
  },
  {
    href: "/admin/profiles" as Route,
    label: "Freelancer Profilleri",
    icon: "briefcase",
  },
  {
    href: "/admin/requests" as Route,
    label: "Talepler & Sözleşmeler",
    icon: "inbox",
  },
  {
    href: "/admin/purchases" as Route,
    label: "Satın Almalar",
    icon: "credit-card",
  },
  { href: "/admin/users" as Route, label: "Kullanıcılar", icon: "contact" },
  { href: "/admin/search" as Route, label: "Arama", icon: "search" },
  { href: "/admin/audit" as Route, label: "Kayıt Defteri", icon: "scroll" },
  {
    href: "/freelancerlar" as Route,
    label: "Freelancer Listesi",
    icon: "globe",
    section: "PAZAR YERİ",
  },
  {
    href: "/profil" as Route,
    label: "Hesap & Ayarlar",
    icon: "user",
    section: "HESAP",
  },
];

const NAV: Record<UserRole, readonly NavItem[]> = {
  FREELANCER: FREELANCER_NAV,
  CLIENT: CLIENT_NAV,
  ADMIN: ADMIN_NAV,
};

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await requireSession();
  const agency =
    session.role === "FREELANCER" && (await isAgencyAccount(session.userId));
  const nav = agency ? AGENCY_NAV : NAV[session.role] || FREELANCER_NAV;

  const header = (
    <Link href={nav[0]!.href} className="flex items-center gap-2.5">
      <span className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg shadow-sm">
        <Store className="size-4" aria-hidden />
      </span>
      <span className="font-display text-base font-extrabold tracking-tight text-foreground">
        Lancerix
      </span>
    </Link>
  );

  const footer = (
    <div className="flex items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">
          {session.fullName}
        </p>
        <div className="mt-1">
          <PublicIdBadge publicId={session.publicId} />
        </div>
      </div>
      <form action={signOut}>
        <button
          type="submit"
          className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground active:scale-[0.98]"
        >
          Çıkış
        </button>
      </form>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-background md:flex">
      <Sidebar
        items={nav}
        header={header}
        footer={footer}
        signOutAction={signOut}
      />

      <main className="mx-auto flex w-full min-w-0 max-w-5xl flex-1 flex-col gap-8 px-4 py-8 pb-28 sm:px-6 sm:py-12 md:pb-12">
        {children}
      </main>
    </div>
  );
}
