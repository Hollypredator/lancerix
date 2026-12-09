export type ChecklistKey = "headline" | "bio" | "services" | "reference" | "listed";

export type ListingChecklist = {
  items: { key: ChecklistKey; ok: boolean; label: string }[];
  /** The four requirements the database trigger checks before a profile can be listed. */
  readyToList: boolean;
};

/**
 * What a freelancer still needs before clients can find them. The thresholds
 * mirror the listing trigger in 20261209020000_freelancer_profiles.sql
 * (headline 2+, bio 20+, one service, one reference), so the panel never says
 * "ready" for a profile the database would refuse to list.
 */
export function listingChecklist(p: {
  headline: string | null;
  bio: string | null;
  services: string[] | null;
  referenceCount: number;
  isListed: boolean;
}): ListingChecklist {
  const required: ListingChecklist["items"] = [
    { key: "headline", ok: (p.headline ?? "").trim().length >= 2, label: "Kısa bir başlık" },
    { key: "bio", ok: (p.bio ?? "").trim().length >= 20, label: "En az 20 karakterlik tanıtım" },
    { key: "services", ok: (p.services ?? []).length >= 1, label: "En az bir uzmanlık alanı" },
    { key: "reference", ok: p.referenceCount >= 1, label: "En az bir referans projesi" },
  ];
  return {
    items: [...required, { key: "listed", ok: p.isListed, label: "Profili yayına al" }],
    readyToList: required.every((i) => i.ok),
  };
}
