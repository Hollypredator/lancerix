"use client";

import { useSyncExternalStore } from "react";

import {
  consentCookie,
  readConsentCookie,
  type ConsentChoice,
} from "@/lib/consent/consent";

const CHANGED = "lx:consent-changed";
export const OPEN_PREFERENCES = "lx:consent-open";

function subscribe(notify: () => void) {
  window.addEventListener(CHANGED, notify);
  return () => window.removeEventListener(CHANGED, notify);
}

/** The current choice; `serverValue` is what the server rendered with. */
export function useConsent(serverValue: ConsentChoice | null = null) {
  return useSyncExternalStore(
    subscribe,
    () => readConsentCookie(document.cookie),
    () => serverValue,
  );
}

export function saveConsent(choice: ConsentChoice) {
  const previous = readConsentCookie(document.cookie);
  document.cookie = consentCookie(choice, window.location.protocol === "https:");
  // An analytics script that already loaded only goes away with a reload.
  if (previous === "all" && choice !== "all") window.location.reload();
  else window.dispatchEvent(new Event(CHANGED));
}
