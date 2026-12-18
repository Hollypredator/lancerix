"use client";

import { OPEN_PREFERENCES } from "./use-consent";

/** Reopens the banner so a choice can be changed or withdrawn. */
export function CookiePreferencesButton({
  children,
  className,
}: Readonly<{ children: React.ReactNode; className?: string }>) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_PREFERENCES))}
    >
      {children}
    </button>
  );
}
