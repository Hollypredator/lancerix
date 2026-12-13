/**
 * "Projeni anlat": turns a client's free-text brief into catalog services
 * without any API key or network call. Each service is found by its catalog
 * label and a few synonyms, matched at word starts so Turkish suffixes
 * ("uygulaması", "logomuz") still hit and "site" inside "kompozisyon" does not.
 * Finding the right freelancers is public_brief_candidates()'s full-text job;
 * this only narrows the pool and fills the chips.
 * Spec: docs/superpowers/specs/2026-12-14-projeni-anlat-design.md
 */
import { SERVICE_CATALOG } from "@/lib/validations/services";

export type BriefAnalysis = {
  services: string[];
  title: string;
  source: "keywords" | "none";
};

const MAX_SERVICES = 3;
const MAX_TITLE = 80;

const SYNONYMS: Partial<Record<string, string[]>> = {
  frontend_gelistirme: ["frontend", "react", "vue", "arayüz kodlama"],
  backend_gelistirme: ["backend", "sunucu tarafı", "node", "django", "laravel"],
  fullstack_gelistirme: ["fullstack", "full stack", "uçtan uca"],
  mobil_uygulama: ["uygulama", "app", "ios", "android", "mobil", "flutter"],
  web_sitesi_kurulumu: ["web sitesi", "websitesi", "site", "landing", "kurumsal site"],
  e_ticaret_kurulumu: ["e-ticaret", "eticaret", "online mağaza", "shopify", "woocommerce", "ikas"],
  cms_kurulumu: ["wordpress", "cms", "webflow"],
  api_gelistirme: ["api", "entegrasyon"],
  veritabani: ["veritabanı", "database", "sql"],
  server_kurulumu: ["sunucu", "server", "vps"],
  domain_hosting: ["domain", "alan adı", "hosting"],
  qa_test: ["test", "hata bulma"],
  bakim_teknik_destek: ["bakım", "teknik destek", "güncelleme"],
  yapay_zeka_entegrasyonu: ["yapay zeka", "chatgpt", "openai", "chatbot"],
  logo_tasarim: ["logo"],
  kurumsal_kimlik: ["kurumsal kimlik", "kartvizit", "marka kimliği"],
  ui_tasarim: ["arayüz", "ui", "figma", "ekran tasarımı"],
  ux_tasarim: ["ux", "kullanıcı deneyimi", "kullanıcı araştırması"],
  sosyal_medya_gorseli: ["post tasarımı", "story", "sosyal medya görsel"],
  sunum_tasarimi: ["sunum", "powerpoint", "keynote"],
  ambalaj_tasarimi: ["ambalaj", "etiket", "kutu tasarımı"],
  video_kurgu: ["kurgu", "montaj", "video düzenleme", "reels"],
  motion_grafik: ["animasyon", "motion"],
  renk_duzeltme: ["renk düzeltme", "color grading"],
  seslendirme_dublaj: ["seslendirme", "dublaj", "dış ses"],
  cekim: ["çekim", "video çek", "drone"],
  metin_yazarligi: ["metin", "copywriting", "slogan"],
  blog_icerigi: ["blog", "makale"],
  ceviri: ["çeviri", "tercüme"],
  seo_icerik: ["seo içerik", "seo yazı"],
  teknik_dokumantasyon: ["dokümantasyon", "kullanım kılavuzu"],
  reklam_yonetimi: ["reklam", "google ads", "meta ads"],
  sosyal_medya_yonetimi: ["instagram", "tiktok", "sosyal medya hesab", "sosyal medya yönetim"],
  seo: ["seo", "google sıralama", "arama motoru"],
  eposta_pazarlama: ["e-posta", "eposta", "mail", "bülten", "newsletter"],
  marka_stratejisi: ["marka stratejisi", "konumlandırma"],
  finansal_raporlama: ["finansal", "mali tablo", "raporlama"],
  butce_nakit_akisi: ["bütçe", "nakit akışı"],
  yatirimci_sunumu: ["yatırımcı", "pitch deck", "iş planı"],
  denetim_hazirligi: ["denetim", "iso"],
  ihracat_danismanligi: ["ihracat", "dış ticaret"],
  tesvik_hibe: ["teşvik", "hibe", "kosgeb"],
  ik_mulakat: ["mülakat", "işe alım", "insan kaynakları"],
  on_muhasebe: ["muhasebe", "fatura"],
  is_danismanligi: ["danışmanlık", "iş geliştirme"],
  proje_yonetimi: ["proje yönetimi", "proje yöneticisi"],
  veri_girisi: ["veri girişi", "excel"],
};

const FOLD: Record<string, string> = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };

/**
 * Lower-case in Turkish, fold Turkish letters to ASCII (so "UI", "cekim" and
 * "çekim" all compare equal) and turn punctuation into single spaces.
 */
function normalize(text: string): string {
  return text
    .toLocaleLowerCase("tr")
    .replace(/[çğıöşüâîû]/g, (ch) => FOLD[ch] ?? ch)
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Catalog order, each service with its word-start patterns. */
const MATCHERS: { value: string; patterns: RegExp[] }[] = Object.values(SERVICE_CATALOG).flatMap((group) =>
  group.items.map((item) => {
    const terms = new Set([item.label, ...(SYNONYMS[item.value] ?? [])].map(normalize).filter(Boolean));
    return {
      value: item.value,
      patterns: [...terms].map((t) => new RegExp(`(?:^| )${escapeRegExp(t)}`, "g")),
    };
  }),
);

/** At most 3 catalog services, most hits first, ties in catalog order. */
export function keywordServices(brief: string): string[] {
  const text = normalize(brief);
  if (!text) return [];
  return MATCHERS.map((m, order) => ({
    value: m.value,
    order,
    hits: m.patterns.reduce((sum, re) => sum + (text.match(re)?.length ?? 0), 0),
  }))
    .filter((s) => s.hits > 0)
    .sort((a, b) => b.hits - a.hits || a.order - b.order)
    .slice(0, MAX_SERVICES)
    .map((s) => s.value);
}

/** The brief's first sentence, cut at a word boundary to at most 80 characters. */
export function suggestTitle(brief: string): string {
  const text = brief.trim().replace(/\s+/g, " ");
  const first = text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;
  if (first.length <= MAX_TITLE) return first;
  const cut = first.slice(0, MAX_TITLE + 1).lastIndexOf(" ");
  return (cut > 0 ? first.slice(0, cut) : first.slice(0, MAX_TITLE)).trimEnd();
}

export function analyzeBrief(brief: string): BriefAnalysis {
  const services = keywordServices(brief);
  return { services, title: suggestTitle(brief), source: services.length > 0 ? "keywords" : "none" };
}
