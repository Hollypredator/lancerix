import type { Route } from "next";
import Link from "next/link";

import type { ContractRow } from "@/lib/data/contracts";
import type { Enums } from "@/lib/supabase/database.types";

type ContractStatus = Enums<"contract_status">;

/** What a contract's state means to the person reading the list. */
const STATUS: Record<ContractStatus, { label: string; tone: "neutral" | "wait" | "live" | "done" | "bad" }> = {
  DRAFT: { label: "Taslak", tone: "neutral" },
  PENDING_REVIEW: { label: "İncelemede", tone: "wait" },
  REVISION_REQUESTED: { label: "Revize istendi", tone: "wait" },
  REJECTED: { label: "Reddedildi", tone: "bad" },
  PENDING_SIGNATURES: { label: "İmza bekliyor", tone: "wait" },
  ACTIVE: { label: "Yürürlükte", tone: "live" },
  TERMINATED: { label: "Feshedildi", tone: "bad" },
  FULFILLED: { label: "Tamamlandı", tone: "done" },
};

const TONE: Record<"neutral" | "wait" | "live" | "done" | "bad", string> = {
  neutral: "bg-muted-foreground/60",
  wait: "bg-amber-500",
  live: "bg-brand",
  done: "bg-emerald-500",
  bad: "bg-destructive",
};

/**
 * One contract per row: name, other side, state. A dot plus a word (never
 * color alone). The whole row is the link.
 */
export function ContractList({ contracts }: Readonly<{ contracts: readonly ContractRow[] }>) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {contracts.map((c) => {
        const s = STATUS[c.status];
        return (
          <li key={c.id}>
            <Link
              href={`/contracts/${c.id}` as Route}
              className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted/60 focus-visible:bg-muted/60"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-foreground">{c.title}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {c.counterpartyName} · {c.reference}
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-foreground">
                <span className={`size-2 rounded-full ${TONE[s.tone]}`} aria-hidden />
                {s.label}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
