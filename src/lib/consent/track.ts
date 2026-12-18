import "server-only";

import { track } from "@vercel/analytics/server";
import { cookies } from "next/headers";

import { allowsOptional, CONSENT_COOKIE, parseConsent } from "./consent";

/** Server-side usage event, sent only for visitors who accepted analytics. */
export async function trackIfAllowed(
  ...args: Parameters<typeof track>
): Promise<void> {
  const choice = parseConsent((await cookies()).get(CONSENT_COOKIE)?.value);
  if (allowsOptional(choice)) await track(...args);
}
