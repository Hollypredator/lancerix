import Image from "next/image";

export const FOUNDING_LABEL = "Founding Freelancer";
export const FOUNDING_HINT = "Lancerix'in ilk 100 freelancer'ından biri";

/**
 * Agencies share the numbering (the first 100 freelancer-role sign-ups), but
 * their profiles say "Founding Agency".
 */
export const FOUNDING_AGENCY_LABEL = "Founding Agency";
export const FOUNDING_AGENCY_HINT =
  "Lancerix'e ilk 100 kayıt arasında katılan ajanslardan biri";

export function foundingText(agency: boolean) {
  return agency
    ? { label: FOUNDING_AGENCY_LABEL, hint: FOUNDING_AGENCY_HINT }
    : { label: FOUNDING_LABEL, hint: FOUNDING_HINT };
}

/** The hexagon crown mark alone (sits on a corner of an avatar). */
export function FoundingMark({
  size = 20,
  className = "",
  agency = false,
}: Readonly<{ size?: number; className?: string; agency?: boolean }>) {
  const { label, hint } = foundingText(agency);
  return (
    <Image
      src="/badges/founding-freelancer.webp"
      alt={label}
      title={`${label}: ${hint}`}
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
    />
  );
}

/** Gold pill with the crown and the label, for the profile header. */
export function FoundingPill({
  className = "",
  agency = false,
}: Readonly<{ className?: string; agency?: boolean }>) {
  const { label, hint } = foundingText(agency);
  return (
    <span
      title={hint}
      className={`inline-flex w-fit items-center gap-1.5 rounded-full bg-gradient-to-b from-amber-300 to-amber-400 py-1 pr-3 pl-1.5 text-xs font-semibold text-zinc-950 shadow-sm ${className}`}
    >
      <Image
        src="/badges/founding-freelancer.webp"
        alt=""
        width={18}
        height={18}
        aria-hidden
      />
      {label}
    </span>
  );
}

/** An avatar with the founding mark pinned to its bottom-right corner. */
export function WithFoundingMark({
  founding: isFounding,
  size,
  children,
  agency = false,
}: Readonly<{
  founding: boolean;
  size: number;
  children: React.ReactNode;
  agency?: boolean;
}>) {
  if (!isFounding) return <>{children}</>;
  const mark = Math.max(16, Math.round(size * 0.38));
  return (
    <span className="relative inline-flex shrink-0">
      {children}
      <FoundingMark
        size={mark}
        agency={agency}
        className="absolute -right-1 -bottom-1 drop-shadow"
      />
    </span>
  );
}
