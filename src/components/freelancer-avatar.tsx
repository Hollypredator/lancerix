import Image from "next/image";

import { mediaUrl } from "@/lib/profile-media";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toLocaleUpperCase("tr-TR"))
    .join("");
}

/** Profile photo, or the name's initials when there is none. */
export function FreelancerAvatar({
  name,
  path,
  size = 44,
  className = "",
  priority = false,
}: Readonly<{
  name: string;
  path: string | null | undefined;
  size?: number;
  className?: string;
  priority?: boolean;
}>) {
  const src = mediaUrl(path);
  const style = { width: size, height: size };
  if (src) {
    return (
      <Image
        src={src}
        alt={name}
        width={size}
        height={size}
        priority={priority}
        sizes={`${size}px`}
        style={style}
        className={`relative shrink-0 rounded-full object-cover ${className}`}
      />
    );
  }
  return (
    <span
      aria-hidden
      style={{ ...style, fontSize: Math.max(12, Math.round(size / 3.2)) }}
      className={`bg-brand/10 text-brand relative flex shrink-0 items-center justify-center rounded-full font-bold ${className}`}
    >
      {initials(name)}
    </span>
  );
}
