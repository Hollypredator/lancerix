import Image from "next/image";

export const FOUNDING_LABEL = "Founding Freelancer";
export const FOUNDING_HINT = "Lancerix'in ilk 100 freelancer'ından biri";

/** The hexagon crown mark alone (sits on a corner of an avatar). */
export function FoundingMark({
  size = 20,
  className = "",
}: Readonly<{ size?: number; className?: string }>) {
  return (
    <Image
      src="/badges/founding-freelancer.webp"
      alt={FOUNDING_LABEL}
      title={`${FOUNDING_LABEL}: ${FOUNDING_HINT}`}
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
    />
  );
}

/** Gold pill with the crown and the label, for the profile header. */
export function FoundingPill({
  className = "",
}: Readonly<{ className?: string }>) {
  return (
    <span
      title={FOUNDING_HINT}
      className={`inline-flex w-fit items-center gap-1.5 rounded-full bg-gradient-to-b from-amber-300 to-amber-400 py-1 pr-3 pl-1.5 text-xs font-semibold text-zinc-950 shadow-sm ${className}`}
    >
      <Image
        src="/badges/founding-freelancer.webp"
        alt=""
        width={18}
        height={18}
        aria-hidden
      />
      {FOUNDING_LABEL}
    </span>
  );
}

/** An avatar with the founding mark pinned to its bottom-right corner. */
export function WithFoundingMark({
  founding,
  size,
  children,
}: Readonly<{
  founding: boolean;
  size: number;
  children: React.ReactNode;
}>) {
  if (!founding) return <>{children}</>;
  const mark = Math.max(16, Math.round(size * 0.38));
  return (
    <span className="relative inline-flex shrink-0">
      {children}
      <FoundingMark
        size={mark}
        className="absolute -right-1 -bottom-1 drop-shadow"
      />
    </span>
  );
}
