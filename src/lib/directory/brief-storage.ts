/**
 * "Projeni anlat": the client's brief lives only in this browser's
 * localStorage for 24 hours, so it survives sign-up (including an email
 * confirmation link opened in a new tab) and reaches the quote form without
 * ever going into a URL or the database. Every helper is a silent no-op when
 * storage is missing or blocked.
 */
export const BRIEF_KEY = "lx:brief";
const TTL_MS = 24 * 60 * 60 * 1000;

export type StoredBrief = { brief: string; title: string };
export type BriefStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function defaultStore(): BriefStore | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function saveBrief(
  value: StoredBrief,
  store: BriefStore | null = defaultStore(),
  now: number = Date.now(),
): void {
  try {
    store?.setItem(BRIEF_KEY, JSON.stringify({ ...value, savedAt: now }));
  } catch {
    // storage full or blocked: the flow still works, the form just starts empty
  }
}

export function readBrief(
  store: BriefStore | null = defaultStore(),
  now: number = Date.now(),
): StoredBrief | null {
  try {
    const raw = store?.getItem(BRIEF_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<StoredBrief & { savedAt: number }> | null;
    if (!v || typeof v.brief !== "string" || typeof v.title !== "string") return null;
    if (typeof v.savedAt !== "number" || now - v.savedAt > TTL_MS) {
      store?.removeItem(BRIEF_KEY);
      return null;
    }
    return { brief: v.brief, title: v.title };
  } catch {
    return null;
  }
}

export function clearBrief(store: BriefStore | null = defaultStore()): void {
  try {
    store?.removeItem(BRIEF_KEY);
  } catch {
    // nothing to clear
  }
}
