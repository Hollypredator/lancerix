/**
 * Cookie consent: one first-party cookie holding the visitor's choice. Only
 * "all" switches on the optional things (Vercel Web Analytics, embedded
 * YouTube videos). "necessary" and "rejected" keep both off; they are stored
 * separately so the record says which button was pressed. Change
 * /cerez-politikasi when what a choice controls changes.
 */
export const CONSENT_COOKIE = "lx_consent";
export const CONSENT_MAX_AGE_SECONDS = 180 * 24 * 60 * 60;

export const CONSENT_CHOICES = ["all", "necessary", "rejected"] as const;
export type ConsentChoice = (typeof CONSENT_CHOICES)[number];

export function parseConsent(value: unknown): ConsentChoice | null {
  return CONSENT_CHOICES.find((c) => c === value) ?? null;
}

export function allowsOptional(choice: ConsentChoice | null): boolean {
  return choice === "all";
}

export function consentCookie(choice: ConsentChoice, secure: boolean): string {
  return `${CONSENT_COOKIE}=${choice}; Path=/; Max-Age=${CONSENT_MAX_AGE_SECONDS}; SameSite=Lax${secure ? "; Secure" : ""}`;
}

export function readConsentCookie(cookieHeader: string): ConsentChoice | null {
  const pair = cookieHeader
    .split(";")
    .map((p) => p.trim())
    .find((p) => p.startsWith(`${CONSENT_COOKIE}=`));
  return parseConsent(pair?.slice(CONSENT_COOKIE.length + 1));
}
