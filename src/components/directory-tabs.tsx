import type { Route } from "next";
import Link from "next/link";

const TABS = [
  { href: "/freelancerlar", label: "Freelancer'lar" },
  { href: "/ajanslar", label: "Ajanslar" },
] as const;

/** Switches between the two public directories. They never share a list. */
export function DirectoryTabs({ active }: Readonly<{ active: (typeof TABS)[number]["href"] }>) {
  return (
    <nav aria-label="Listeler" className="flex gap-1 self-start rounded-full border border-border bg-card p-1">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href as Route}
          aria-current={t.href === active ? "page" : undefined}
          className={
            t.href === active
              ? "rounded-full bg-foreground px-4 py-1.5 text-sm font-semibold text-background"
              : "rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          }
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
