/** Status pill shared by the legacy contract page and the AGREEMENT view. */
export function ContractStatusBadge({
  status,
  productType,
}: Readonly<{ status: string; productType?: string }>) {
  // Before signing an AGREEMENT is an offer: the client asked for a change,
  // not a revision (revisions are what they spend after signing).
  const revisionLabel = productType === "AGREEMENT" ? "Değişiklik İstendi" : "Revizyon İstendi";
  const config: Record<string, { label: string; color: string }> = {
    DRAFT: { label: "Taslak", color: "bg-muted/80 text-foreground/80 dark:bg-zinc-800 dark:text-muted-foreground" },
    PENDING_SIGNATURES: { label: "İmza Bekliyor", color: "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60" },
    PENDING_REVIEW: { label: "İnceleme Bekliyor", color: "bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/60" },
    REVISION_REQUESTED: { label: revisionLabel, color: "bg-orange-50 text-orange-700 border border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800/60" },
    REJECTED: { label: "Reddedildi", color: "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60" },
    ACTIVE: { label: "Aktif", color: "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60" },
    TERMINATED: { label: "Sonlandırıldı", color: "bg-muted/80 text-muted-foreground dark:bg-zinc-800 dark:text-muted-foreground" },
    FULFILLED: { label: "Tamamlandı", color: "bg-brand/10 text-brand" },
  };

  const c = config[status] ?? { label: status, color: "bg-muted/80 text-foreground/80" };

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${c.color}`}>
      {c.label}
    </span>
  );
}
