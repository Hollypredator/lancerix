import { describe, expect, it } from "vitest";

import { BRIEF_KEY, clearBrief, readBrief, saveBrief, type BriefStore } from "@/lib/directory/brief-storage";

function memoryStore(): BriefStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

describe("brief storage", () => {
  it("round-trips a saved brief", () => {
    const store = memoryStore();
    saveBrief({ brief: "Kafe uygulaması lazım, iOS ve Android.", title: "Kafe uygulaması" }, store);
    expect(readBrief(store)).toEqual({ brief: "Kafe uygulaması lazım, iOS ve Android.", title: "Kafe uygulaması" });
  });

  it("reads null after clearBrief", () => {
    const store = memoryStore();
    saveBrief({ brief: "Kafe uygulaması lazım, iOS ve Android.", title: "" }, store);
    clearBrief(store);
    expect(readBrief(store)).toBeNull();
  });

  it("reads null for corrupt or wrongly shaped values", () => {
    const store = memoryStore();
    store.data.set(BRIEF_KEY, "{bozuk");
    expect(readBrief(store)).toBeNull();
    store.data.set(BRIEF_KEY, JSON.stringify({ brief: 3 }));
    expect(readBrief(store)).toBeNull();
  });

  it("expires a brief after 24 hours", () => {
    const store = memoryStore();
    const now = Date.UTC(2026, 11, 14, 12);
    saveBrief({ brief: "Kafe uygulaması lazım, iOS ve Android.", title: "" }, store, now);
    expect(readBrief(store, now + 23 * 3600_000)).not.toBeNull();
    expect(readBrief(store, now + 25 * 3600_000)).toBeNull();
    expect(store.data.has(BRIEF_KEY)).toBe(false);
  });

  it("never throws when storage is unavailable", () => {
    const broken: BriefStore = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
      removeItem: () => {
        throw new Error("denied");
      },
    };
    expect(readBrief(broken)).toBeNull();
    expect(() => saveBrief({ brief: "x", title: "" }, broken)).not.toThrow();
    expect(() => clearBrief(broken)).not.toThrow();
    expect(readBrief(null)).toBeNull();
  });
});
