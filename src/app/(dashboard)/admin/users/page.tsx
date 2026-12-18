import { Briefcase, Inbox, ScrollText, Search } from "lucide-react";
import Link from "next/link";

import { PageHeading, Rows, Row, EmptyState } from "@/components/page-shell";
import { QuickActions, type QuickAction } from "@/components/quick-actions";
import { requireRole } from "@/lib/auth/session";
import { currentProIds } from "@/lib/data/admin-marketplace";
import { listProfilesByRole } from "@/lib/data/admin-users";

const TABS = [
  { key: "freelancer", label: "Freelancer'lar" },
  { key: "agency", label: "Ajanslar" },
  { key: "client", label: "Müşteriler" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const QUICK_ACTIONS: readonly QuickAction[] = [
  {
    label: "Profiller",
    icon: Briefcase,
    href: "/admin/profiles",
    tint: "emerald",
  },
  { label: "Talepler", icon: Inbox, href: "/admin/requests", tint: "sky" },
  { label: "Arama", icon: Search, href: "/admin/search", tint: "amber" },
  {
    label: "Kayıt defteri",
    icon: ScrollText,
    href: "/admin/audit",
    tint: "indigo",
  },
];

export default async function AdminUsersPage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ tab?: string }> }>) {
  await requireRole("ADMIN");
  const { tab: rawTab } = await searchParams;
  const tab: TabKey = TABS.some((t) => t.key === rawTab)
    ? (rawTab as TabKey)
    : "freelancer";

  return (
    <>
      <QuickActions items={QUICK_ACTIONS} />

      <PageHeading
        title="Kullanıcılar"
        subtitle="Platformdaki freelancer'lar, ajanslar ve müşteriler tek dizinde."
      />

      <nav className="-mb-px flex items-center gap-1 overflow-x-auto border-b border-zinc-200/60 dark:border-zinc-800/60">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/users?tab=${t.key}`}
            className={`border-b-2 px-3 py-2.5 text-sm whitespace-nowrap ${
              tab === t.key
                ? "border-zinc-950 font-medium text-zinc-950 dark:border-zinc-50 dark:text-zinc-50"
                : "border-transparent text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      <PeopleTab tab={tab} />
    </>
  );
}

/** Joined within the last 7 days -- worth an admin's eye without digging into each profile. */
const NEW_MEMBER_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

const EMPTY_TEXT: Record<TabKey, string> = {
  freelancer: "Kayıtlı bir freelancer yok.",
  agency: "Kayıtlı bir ajans yok.",
  client: "Kayıtlı bir müşteri yok.",
};

async function PeopleTab({ tab }: Readonly<{ tab: TabKey }>) {
  const role = tab === "client" ? "CLIENT" : "FREELANCER";
  const [profiles, pro] = await Promise.all([
    listProfilesByRole(role),
    role === "FREELANCER"
      ? currentProIds()
      : Promise.resolve(new Set<string>()),
  ]);

  // Agencies are FREELANCER accounts with is_agency: same role, own tab.
  const people =
    role === "CLIENT"
      ? profiles
      : profiles.filter((p) => p.is_agency === (tab === "agency"));

  if (people.length === 0) {
    return (
      <EmptyState
        title="Henüz kimse yok"
        description={EMPTY_TEXT[tab]}
      />
    );
  }

  return (
    <Rows>
      {people.map((p) => {
        const isNew =
          Date.now() - Date.parse(p.created_at) < NEW_MEMBER_WINDOW_MS;
        return (
          <Link key={p.id} href={`/admin/users/${p.id}`}>
            <Row>
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 truncate text-sm font-medium text-zinc-950 dark:text-zinc-50">
                    {p.full_name}
                    {pro.has(p.id) ? (
                      <span className="rounded-full bg-zinc-900 px-1.5 py-0.5 text-[0.65rem] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                        Pro
                      </span>
                    ) : null}
                    {isNew ? (
                      <span className="rounded-full bg-brand-muted text-brand px-1.5 py-0.5 text-[0.65rem] font-semibold">
                        Yeni
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                    {p.email} · {p.created_at.slice(0, 10)} tarihinde katıldı
                    {tab === "agency" && p.team_size
                      ? ` · ${p.team_size} kişilik ekip`
                      : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="tnum rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                    {p.contractCount} sözleşme
                  </span>
                  <span className="tnum font-mono text-xs text-zinc-400 dark:text-zinc-500">
                    {p.public_id}
                  </span>
                </div>
              </div>
            </Row>
          </Link>
        );
      })}
    </Rows>
  );
}
