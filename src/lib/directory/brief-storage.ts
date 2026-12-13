/**
 * "Projeni anlat": the client's brief lives only in this tab's sessionStorage,
 * so it survives sign-up and reaches the quote form without ever going into a
 * URL or the database. Every helper is a silent no-op when storage is missing
 * or blocked.
 */
export const BRIEF_KEY = "lx:brief";

export type StoredBrief = { brief: string; title: string };
export type BriefStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function defaultStore(): BriefStore | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

export function saveBrief(value: StoredBrief, store: BriefStore | null = defaultStore()): void {
  try {
    store?.setItem(BRIEF_KEY, JSON.stringify(value));
  } catch {
    // storage full or blocked: the flow still works, the form just starts empty
  }
}

export function readBrief(store: BriefStore | null = defaultStore()): StoredBrief | null {
  try {
    const raw = store?.getItem(BRIEF_KEY);
    if (!raw) return null;
    const v: unknown = JSON.parse(raw);
    if (
      typeof v === "object" &&
      v !== null &&
      typeof (v as StoredBrief).brief === "string" &&
      typeof (v as StoredBrief).title === "string"
    ) {
      return { brief: (v as StoredBrief).brief, title: (v as StoredBrief).title };
    }
    return null;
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
