import { PROJECT_CATEGORIES, type ProjectCategory } from "@/lib/validations/project-category";

export type OfferFormValues = {
  title: string;
  scopeOfWork: string;
  projectCategory: ProjectCategory;
  amount: string;
  dueDate: string;
  revisionsIncluded: number;
  paymentNote: string;
};

/**
 * The values a submitted offer form carried, so the form can show them again
 * when the server refuses it (React resets an uncontrolled form after its
 * action runs, which would otherwise wipe everything the freelancer typed).
 */
export function offerFormValues(formData: FormData, fallback: OfferFormValues): OfferFormValues {
  const text = (key: keyof OfferFormValues): string => {
    const v = formData.get(key);
    return typeof v === "string" ? v : String(fallback[key]);
  };
  const category = formData.get("projectCategory");
  const revisions = Number.parseInt(String(formData.get("revisionsIncluded") ?? ""), 10);
  return {
    title: text("title"),
    scopeOfWork: text("scopeOfWork"),
    projectCategory: (PROJECT_CATEGORIES as readonly string[]).includes(String(category))
      ? (category as ProjectCategory)
      : fallback.projectCategory,
    amount: text("amount"),
    dueDate: text("dueDate"),
    revisionsIncluded: Number.isNaN(revisions) ? fallback.revisionsIncluded : revisions,
    paymentNote: text("paymentNote"),
  };
}
