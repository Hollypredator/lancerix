import type { ProjectCategory } from "@/lib/validations/project-category";

/**
 * Contract text generated from a service listing package.
 *
 * The text is COPIED into the contract row (scope_of_work) at creation, so a
 * later edit of this template never rewrites a signed contract. Bump
 * TEMPLATE_VERSION whenever the wording changes; it is written into the text
 * so a contract states which wording it was born from.
 *
 * This is a drafting aid, not legal advice: the freelancer reviews and edits
 * the text in the wizard before the client sees it, and both parties sign.
 */
export const TEMPLATE_VERSION = "ilan-v1";

/**
 * Eser sözleşmesi (TBK md. 470 vd.): a defined result is owed and accepted.
 * Vekalet (TBK md. 502 vd.): care and effort over a period, no guaranteed
 * result. Picking by category is a default; the freelancer can edit the text.
 */
export type ContractKind = "ESER" | "VEKALET";

const KIND_BY_CATEGORY: Record<ProjectCategory, ContractKind> = {
  SOFTWARE: "ESER",
  DESIGN: "ESER",
  VIDEO: "ESER",
  CONTENT: "ESER",
  MARKETING: "VEKALET",
  BUSINESS: "VEKALET",
  OTHER: "ESER",
};

export function contractKindFor(category: ProjectCategory): ContractKind {
  return KIND_BY_CATEGORY[category];
}

export type ListingPackage = {
  title: string;
  category: ProjectCategory;
  description: string;
  priceKurus: number;
  deliveryDays: number;
  revisions: number;
  includes: readonly string[];
  excludes: readonly string[];
};

/** 1250000 -> "12.500,00": the format parseTryToKurus reads back. */
export function kurusToTryInput(kurus: number): string {
  if (!Number.isSafeInteger(kurus) || kurus < 0) throw new RangeError("invalid kurus");
  const whole = Math.floor(kurus / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${whole},${String(kurus % 100).padStart(2, "0")}`;
}

const bullets = (items: readonly string[], empty: string) =>
  items.length > 0 ? items.map((i) => `- ${i}`).join("\n") : empty;

export function buildScopeFromListing(pkg: ListingPackage, clientBrief: string): string {
  const kind = contractKindFor(pkg.category);
  const nature =
    kind === "ESER"
      ? "Bu sözleşme bir eser sözleşmesidir (TBK md. 470 vd.): freelancer aşağıdaki çıktıyı teslim etmeyi, müşteri teslimi kabul edip bedeli ödemeyi üstlenir."
      : "Bu sözleşme bir vekalet ilişkisi niteliğindedir (TBK md. 502 vd.): freelancer işi özenle ve belirtilen kapsamda yürütür; belirli bir sonuç taahhüdü verilmez.";

  return [
    `[Şablon: ${TEMPLATE_VERSION}]`,
    "",
    `HİZMET: ${pkg.title}`,
    pkg.description.trim(),
    "",
    "MÜŞTERİNİN TALEBİ:",
    clientBrief.trim(),
    "",
    "PAKETE DAHİL:",
    bullets(pkg.includes, "- İlan açıklamasındaki hizmet."),
    "",
    "KAPSAM DIŞI (ayrıca anlaşılmadıkça yapılmaz):",
    bullets(pkg.excludes, "- İlanda sayılmayan her iş."),
    "",
    `TESLİM SÜRESİ: Sözleşmenin yürürlüğe girmesinden itibaren ${pkg.deliveryDays} gün.`,
    `REVİZYON: ${pkg.revisions} tur. Sonraki turlar kapsam dışıdır ve ayrıca anlaşılır.`,
    "",
    "NİTELİK:",
    nature,
    "",
    "FİKRİ HAKLAR:",
    "Bedelin tamamının ödenmesiyle, teslim edilen eser üzerindeki mali haklar (FSEK md. 20 vd.: işleme, çoğaltma, yayma, temsil, umuma iletim) Türkiye'de ve süresiz olarak, yalnızca bu işin amacıyla sınırlı biçimde müşteriye devredilir (FSEK md. 52). Manevi haklar ve devredilemeyen haklar freelancer'da kalır. Freelancer, eseri portfolyosunda göstermek için kullanabilir; müşteri aksini yazılı olarak bildirmedikçe izin verilmiş sayılır.",
    "",
    "GİZLİLİK:",
    "Taraflar, işin yürütülmesi sırasında öğrendikleri ticari ve teknik bilgileri üçüncü kişilerle paylaşmaz.",
    "",
    "FESİH:",
    "Taraflardan biri yazılı bildirimle sözleşmeyi feshedebilir. Fesih anına kadar yapılan işin bedeli, tamamlanma oranına göre ödenir.",
  ].join("\n");
}
