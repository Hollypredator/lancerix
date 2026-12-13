# "Projeni anlat" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Müşteri ana sayfada projesini 2-3 cümleyle yazar, Lancerix brief'e uyan freelancer'ları listeler, müşteri birini seçer ve teklif formu brief ile dolu gelir.

**Architecture:** Brief, API anahtarı olmadan, sunucudaki bir sözlükle (katalog etiketleri ve eş anlamlılar) katalog hizmetlerine çevrilir. Yeni bir security definer RPC, Türkçe tam metin aramasıyla adayları "benzer referansı olan → Pro → uygunluk → yeni" sırasıyla döner. Sonuç sayfası istemci tarafında çizilir, brief `sessionStorage`'da tutulur ve hiçbir yerde saklanmaz.

**Tech Stack:** Next.js App Router, Supabase Postgres (RPC, `turkish` text search), Zod 4, Vitest, `@vercel/analytics` (yeni bağımlılık). Yapay zekâ ya da dış API yok.

**Spec:** `docs/superpowers/specs/2026-12-14-projeni-anlat-design.md` (onaylandı 2026-12-14; çözümleme anahtarsız, hero'da varsayılan sekme "Projeni anlat").

## Global Constraints

- Talep yine tek freelancer'a gider: `requestFromProfile` / `create_project_request` değişmez.
- Brief en az 20, en çok 1.000 karakter. Başlık önerisi en çok 80 karakter. Hizmet sayısı 0-3, yalnızca `SERVICE_CATALOG` değerleri.
- Kullanıcıya görünen metinde "en iyi", "best fit", "eşleşme puanı" ya da yüzde yok. Sonuç başlığı: "Brief'ine uyan freelancer'lar".
- Brief URL'ye konmaz, veritabanına yazılmaz, analitik olayına eklenmez. Yalnızca `sessionStorage` anahtarı `lx:brief` altında `{ brief: string, title: string }` olarak tutulur.
- Sıralama: `match_reference is not null desc, is_pro desc, match_rank desc, listed_at desc`.
- Ücretli öne çıkarılanlar ayrı şeritte, `FeaturedHeading` ile etiketli durur, aday listesini değiştirmez.
- Çözümleme saf ve senkrondur: ağ çağrısı yok, `OPENAI_API_KEY` ya da başka bir anahtar kullanılmaz. Brief hiçbir dış servise gitmez.
- Gizlilik satırı (TR): "Yazdığın metin yalnızca arama için kullanılır, saklanmaz."
- Proje kuralları: `any` yok, sınırlarda Zod, `database.types.ts` elle yamanır (tam regen yok), `supabase db push` hosted projeye gider (Docker yok).
- Sıralama değiştiği için `/freelancerlar/siralama-politikasi` aynı commit'te güncellenir, `UPDATED` tarihi "14 Aralık 2026" olur.

## Review Focus

1. **Brief'te katalogla örtüşen kelime yok** ("bir şey lazım"): hata değil, hizmet filtresi olmadan tam metin araması yapılır. Hiç sonuç çıkmazsa dürüst boş mesaj gösterilir. → Task 2 `analyzeBrief` testi ve Task 4 boş durum.
2. **Türkçe ekler ve büyük harf:** "UYGULAMASI", "İnstagram hesabımız", "logomuzu" doğru hizmete düşmeli. Kelime ortası eşleşme yanlış sonuç vermemeli ("site", "kompozisyon"un içinde değil; "app", "happy"nin içinde değil). → Task 2 testleri.
3. **Yalnızca durak kelimelerden oluşan brief** ("ve bir de ile"): `to_tsvector` boş döner, sorgu yine çalışmalı ve hiçbir profile "Benzer iş" satırı eklenmemeli (null sorgu, çökme yok). → Task 1 SQL kontrolü.
4. **Giriş yapmamış müşteri:** brief, kayıt sonrası profil sayfasına dönüşte formda durmalı. Talep başarıyla gönderilince `lx:brief` silinmeli, başka bir profilde tekrar dolmamalı. → Task 4 adımları.
5. **Müşteri tüm çipleri kaldırır:** liste hata vermeden hizmet filtresi olmadan yenilenir. → Task 3 testi.

---

### Task 1: Veritabanı — aday sorgusu ve sıralama politikası

**Files:**
- Create: `supabase/migrations/20261214000000_brief_candidates.sql`
- Create: `supabase/tests/brief_candidates_check.sql`
- Modify: `src/lib/supabase/database.types.ts` (Functions bölümü, elle)
- Modify: `src/app/freelancerlar/siralama-politikasi/page.tsx`

**Interfaces:**
- Produces:
  - `public.public_brief_candidates(p_services text[] default null, p_query text default '', p_limit int default 24, p_offset int default 0)`: `public_freelancers` ile aynı 14 kolon, artı `match_rank real`, `match_reference text`. `anon` ve `authenticated` rollerine izin verilir.

- [ ] **Step 1: Kontrol betiğini yaz** (`supabase/tests/brief_candidates_check.sql`, `begin … rollback` içinde)

  Kurulum: iki yayındaki freelancer. A Pro değil, referansı "Kafe sadakat uygulaması", açıklaması "iOS ve Android mobil uygulama". B Pro, referansı "Lojistik paneli". İkisinin de hizmetleri `{mobil_uygulama}`. Fixture'lar `auth.users` + `profiles` satırlarıdır. Pro için `freelancer_memberships`'e ACTIVE satır eklenir. Yeni kullanıcı tetikleyicisi profil satırını zaten oluşturuyorsa insert yerine update yapılır.

  Doğrulamalar (`raise exception` ile):
  - `p_query = 'kafemiz için sadakat uygulaması'` → ilk satır A, `match_reference = 'Kafe sadakat uygulaması'`. B'nin `match_reference`'ı null.
  - `p_query = 've bir de ile'` → hata yok, iki satırın da `match_reference`'ı null, B (Pro) önce.
  - `p_services = '{logo_tasarim}'` → A ve B dönmez.

- [ ] **Step 2: Kontrolü çalıştır, başarısız olduğunu gör**

  Supabase MCP `execute_sql` ile betiği çalıştır.
  Beklenen: `function public.public_brief_candidates(...) does not exist`.

- [ ] **Step 3: Migration'ı yaz**

  `public_brief_candidates`, `20261211010000_reference_showcase.sql` içindeki `public_freelancers` gövdesini kopyalar: aynı `where`, aynı `preview_references`. Değişen kısımlar:

  ```sql
  -- sorgu: brief'in Türkçe kökleri OR ile; durak kelimeden ibaretse null
  q as (
    select nullif(
      (select string_agg(quote_literal(l.lexeme), ' | ')
         from unnest(to_tsvector('turkish', coalesce(p_query, ''))) l), ''
    )::tsquery as q
  )
  -- profil vektörü: referans başlık+açıklama 'A', headline 'B', bio 'C'
  -- match_rank   = ts_rank(vektör, q), q null ise 0
  -- match_reference = ts_rank(to_tsvector('turkish', r.title || ' ' || coalesce(r.description,'')), q) > 0 olan
  --                   referanslar arasında rank'ı en yüksek olanın title'ı, yoksa null
  order by (match_reference is not null) desc, is_pro desc, match_rank desc, p.listed_at desc
  ```

  Limit ve offset sınırlaması `public_freelancers`'takiyle aynıdır (1-48). Yetkiler: `revoke all … from public`, `grant execute … to anon, authenticated`.

- [ ] **Step 4: Push ve kontrol**

  Run: `npx supabase db push`, ardından Step 1 betiği `execute_sql` ile.
  Beklenen: push başarılı, betik exception fırlatmadan biter.

- [ ] **Step 5: Tipleri elle yama**

  `Functions` altına `public_brief_candidates` (Args: `p_services?: string[]; p_query?: string; p_limit?: number; p_offset?: number`; Returns: `public_freelancers` satırı artı `match_rank: number; match_reference: string`) eklenir.

- [ ] **Step 6: Sıralama politikasını güncelle**

  `UPDATED = "14 Aralık 2026"`. "Sıralama nasıl çalışır" bölümünün `body` dizisine şu paragraf eklenir:

  > "Projeni anlat" ile arama yaptığında, önce brief'indeki kelimelere benzeyen bir referans projesi olan freelancer'lar, eşitlikte Pro üyeler, sonra en yeni yayına girenler gösterilir. Benzerlik, kelimelerin referans başlığı, açıklaması, profil başlığı ve tanıtım yazısında geçmesine bakar. Bir kalite puanı değildir. Ücretli öne çıkarılanlar bu listeye karışmaz, ayrı ve etiketli bir alanda durur.

  Dosya başındaki yorum bloğuna `public_brief_candidates()` da eklenir.

- [ ] **Step 7: Doğrula ve commit et**

  Run: `npm run typecheck`. Beklenen: hata yok.

  ```bash
  git add supabase/migrations/20261214000000_brief_candidates.sql supabase/tests/brief_candidates_check.sql src/lib/supabase/database.types.ts src/app/freelancerlar/siralama-politikasi/page.tsx
  git commit -m "feat: brief candidate ranking RPC"
  ```

---

### Task 2: Brief çözümleme (anahtarsız)

**Files:**
- Create: `src/lib/directory/brief-match.ts`
- Create: `src/lib/directory/brief-match.test.ts`
- Modify: `src/lib/validations/directory.ts`

**Interfaces:**
- Produces (`src/lib/validations/directory.ts`):
  - `briefSchema = z.string().trim().min(20, "Projeni en az bir iki cümleyle anlat.").max(1000, "Brief çok uzun.")`
  - `catalogServicesSchema`: `string[]`, katalogda olmayanları atar, tekrarları kaldırır, en fazla 3 tutar. Hata fırlatmaz.
- Produces (`src/lib/directory/brief-match.ts`, saf, `server-only` değil):
  - `type BriefAnalysis = { services: string[]; title: string; source: "keywords" | "none" }`
  - `keywordServices(brief: string): string[]`: en çok 3 katalog değeri, eşleşme sayısı çoktan aza, eşitlikte katalog sırası.
  - `suggestTitle(brief: string): string`: ilk cümle, en çok 80 karakter, kelime ortasından kesilmez.
  - `analyzeBrief(brief: string): BriefAnalysis`

- [ ] **Step 1: Testleri yaz** (`brief-match.test.ts`)

  ```ts
  it("finds services through Turkish suffixes", () => {
    expect(analyzeBrief("Kafemiz için sadakat uygulaması ve yeni logomuz lazım.").services)
      .toEqual(expect.arrayContaining(["mobil_uygulama", "logo_tasarim"]));
  });
  it("is case-insensitive with Turkish casing", () => {
    expect(keywordServices("İNSTAGRAM HESABIMIZI YÖNETECEK BİRİ")).toContain("sosyal_medya_yonetimi");
  });
  it("matches only at word starts", () => {
    expect(keywordServices("Kompozisyon ödevi için happy bir metin")).not.toContain("web_sitesi_kurulumu");
    expect(keywordServices("Kompozisyon ödevi için happy bir metin")).not.toContain("mobil_uygulama");
  });
  it("returns at most 3 services, most hits first", /* 5 hizmete dokunan brief → length 3, en çok geçen ilk */);
  it("returns source none and a title when nothing matches", () => {
    const r = analyzeBrief("Bir konuda yardıma ihtiyacım var, detayları konuşalım.");
    expect(r).toMatchObject({ services: [], source: "none" });
    expect(r.title).toBe("Bir konuda yardıma ihtiyacım var, detayları konuşalım.");
  });
  it("every catalog service has at least one synonym or label hit", () => {
    for (const g of Object.values(SERVICE_CATALOG)) for (const i of g.items)
      expect(keywordServices(`${i.label} lazım, detaylar şöyle`)).toContain(i.value);
  });
  it("suggestTitle cuts at a word boundary within 80 chars", /* 200 karakterlik tek cümle → <=80, kelime bölünmez, boşlukla bitmez */);
  ```

  Ayrıca `validations/directory` için: `catalogServicesSchema.parse(["seo","seo","x"])` → `["seo"]`; `briefSchema` 19 karakteri reddeder, 1000'i kabul eder, 1001'i reddeder.

- [ ] **Step 2: Çalıştır, başarısız olduğunu gör**

  Run: `npx vitest run src/lib/directory/brief-match.test.ts`
  Beklenen: FAIL, modül bulunamadı.

- [ ] **Step 3: Uygula**

  - **Normalleştirme:** metin `toLocaleLowerCase("tr")` ile küçültülür, noktalama boşluğa çevrilir.
  - **Eşleşme:** her terim kelime başında aranır: `(^|\s)terim`, terimden sonra ek gelebilir. Çok kelimeli terimler ("web sitesi") de aynı kuralla aranır.
  - **Terim listesi:** her hizmetin terimleri, katalog `label`'ı (küçültülmüş) artı aşağıdaki sözlüktür. Testteki "her hizmet" kuralı sözlüğün eksiksizliğini korur.

    ```ts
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
      yapay_zeka_entegrasyonu: ["yapay zeka", "yapay zekâ", "chatgpt", "openai", "chatbot"],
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
    ```

  - **Sonuç:** `source`, hizmet bulunduysa `"keywords"`, bulunamadıysa `"none"` olur. `title` her zaman `suggestTitle(brief)`'tir.

- [ ] **Step 4: Çalıştır, geçtiğini gör**

  Run: `npx vitest run src/lib/directory/brief-match.test.ts`. Beklenen: PASS.

  Sözlüğe ekleme yaparken "kelime başı" testi bozulursa, çakışan kısa terim (örneğin "site") daha uzun bir terimle değiştirilir.

- [ ] **Step 5: Commit**

  ```bash
  git add src/lib/directory/brief-match.ts src/lib/directory/brief-match.test.ts src/lib/validations/directory.ts
  git commit -m "feat: keyless brief analysis into catalog services"
  ```

---

### Task 3: Veri katmanı, server action ve analitik

**Files:**
- Modify: `src/lib/data/freelancers.ts`
- Create: `src/app/freelancerlar/projen/actions.ts`
- Create: `src/app/freelancerlar/projen/actions.test.ts`
- Modify: `src/app/freelancerlar/actions.ts`
- Modify: `package.json` (`@vercel/analytics`)
- Modify: `src/app/layout.tsx` (`<Analytics />`)

**Interfaces:**
- Consumes: Task 1 `public_brief_candidates`; Task 2 `analyzeBrief`, `briefSchema`, `catalogServicesSchema`.
- Produces:
  - `type BriefCandidate = DirectoryFreelancer & { matchReference: string | null }`
  - `getBriefCandidates(services: string[], query: string, page: number): Promise<{ items: BriefCandidate[]; hasMore: boolean; featured: DirectoryFreelancer[] }>`. `featured`, `public_featured_freelancers` RPC'sinden en çok 6 profildir, yalnızca `page === 1` iken dolu gelir. Servis dizisi boşsa iki RPC'ye de `null` gider.
  - `matchBrief(input: { brief: string; services?: string[]; page?: number }): Promise<MatchBriefResult>`
  - `type MatchBriefResult = { ok: true; services: string[]; title: string; items: BriefCandidate[]; hasMore: boolean; featured: DirectoryFreelancer[] } | { ok: false; error: string }`

- [ ] **Step 1: Action testlerini yaz** (`actions.test.ts`; `getBriefCandidates` ve `@vercel/analytics/server` mock'lanır)

  - Brief 19 karakterse `{ ok: false, error: "Projeni en az bir iki cümleyle anlat." }` döner, `getBriefCandidates` çağrılmaz.
  - `services` verilmemişse `analyzeBrief` sonucu kullanılır ve `track("brief_submitted", { services: <adet>, source: "keywords" | "none" })` gönderilir. Olayda brief metni yoktur.
  - `services` verilmişse (çip düzenleme ya da sayfa değişimi) `track` çağrılmaz ve `title` `""` döner. Hizmetler `catalogServicesSchema`'dan geçer: `["seo","uydurma"]` → `getBriefCandidates(["seo"], …)`.
  - `services: []` → `getBriefCandidates([], brief, 1)` çağrılır, sonuç `ok: true` olur.

- [ ] **Step 2: Çalıştır, başarısız olduğunu gör**

  Run: `npx vitest run src/app/freelancerlar/projen/actions.test.ts`. Beklenen: FAIL.

- [ ] **Step 3: Uygula**

  - `npm i @vercel/analytics`.
  - `getBriefCandidates`: `toFreelancer` yeniden kullanılır, `match_reference` → `matchReference` eşlenir.
  - `matchBrief`: `"use server"`. Sıra: doğrulama → (servis yoksa) `analyzeBrief` → `getBriefCandidates`. Hiçbir şey saklanmaz.
  - `requestFromProfile`: formdan `fromBrief === "1"` gelir ve talep başarılı olursa `track("request_sent_from_brief")` çağrılır.
  - `src/app/layout.tsx` gövdesine `<Analytics />` eklenir.

- [ ] **Step 4: Testleri, typecheck'i ve lint'i çalıştır**

  Run: `npm run test && npm run typecheck && npm run lint`. Beklenen: hepsi geçer.

- [ ] **Step 5: Commit**

  ```bash
  git add package.json package-lock.json src/lib/data/freelancers.ts src/app/freelancerlar/projen/actions.ts src/app/freelancerlar/projen/actions.test.ts src/app/freelancerlar/actions.ts src/app/layout.tsx
  git commit -m "feat: matchBrief action and brief analytics events"
  ```

---

### Task 4: Sonuç sayfası ve teklif formunu doldurma

**Files:**
- Create: `src/app/freelancerlar/projen/page.tsx` (server; `robots: { index: false, follow: true }`, başlık "Brief'ine uyan freelancer'lar - Lancerix")
- Create: `src/app/freelancerlar/projen/brief-results.tsx` (client)
- Create: `src/lib/directory/brief-storage.ts` (client güvenli; `"server-only"` yok)
- Modify: `src/app/freelancerlar/request-form.tsx`
- Modify: `src/components/freelancer-card.tsx`

**Interfaces:**
- Consumes: Task 3 `matchBrief`, `MatchBriefResult`, `BriefCandidate`.
- Produces (`brief-storage.ts`): `BRIEF_KEY = "lx:brief"`, `saveBrief(v: { brief: string; title: string }): void`, `readBrief(): { brief: string; title: string } | null`, `clearBrief(): void`. Bozuk JSON ya da `sessionStorage` erişim hatası `null` / sessiz no-op olarak döner.
- Produces (`freelancer-card.tsx`): yeni isteğe bağlı prop `similarWork?: string | null`. Doluysa kartta `Benzer iş: {similarWork}` satırı çıkar.

- [ ] **Step 1: Depolama testini yaz** (`src/lib/directory/brief-storage.test.ts`, `// @vitest-environment jsdom`)

  Kaydet ve oku gidiş-dönüşü çalışır. `clearBrief` sonrası `readBrief()` `null` döner. Elle yazılmış `"{bozuk"` değeri `null` döner.

  Run: `npx vitest run src/lib/directory/brief-storage.test.ts` → önce FAIL, uygulamadan sonra PASS.

- [ ] **Step 2: `brief-results.tsx`'i uygula**

  - **Mount:** `readBrief()` çağrılır. Brief yoksa "Önce projeni anlat" mesajı ve ana sayfaya (`/`) bir bağlantı gösterilir. Brief varsa `matchBrief({ brief })` çağrılır.
  - **Üst kısım:** "Brief'ine göre:" ve hizmet çipleri görünür. Çip kaldırma, ya da `SERVICE_CATALOG`'dan açılan bir select ile ekleme, `matchBrief({ brief, services })` çağırır. Kaldırılan son çip boş dizi gönderir, bu da hizmet filtresi olmadan arama demektir.
  - **Öne çıkanlar:** `featured` doluysa `<FeaturedHeading />` ve kartlar, listenin üstünde ayrı bir şerit olarak gösterilir.
  - **Liste:** `FreelancerCard` ile, `similarWork={c.matchReference}`. "Daha fazla göster" bir sonraki `page` değeriyle çağırır ve sonuçları sona ekler.
  - **Boş durum:** "Bu iş için henüz benzer referansı olan profil yok." Altında ilk hizmetin `servicePath` bağlantısı ve `/freelancerlar` "Kategoriden seç" bağlantısı.
  - **Hata:** `{ ok: false }` gelirse `error` metni gösterilir.
  - **Başlık:** sınıflandırma sonrası `saveBrief({ brief, title })` ile güncellenir.

- [ ] **Step 3: `request-form.tsx`'i uygula**

  - Mount'ta `readBrief()` doluysa `title` ve `brief` alanlarına `defaultValue` verilir (alanlar `key` ile yeniden çizilir) ve `<input type="hidden" name="fromBrief" value="1">` eklenir.
  - Üstte tek satır gösterilir: "Brief'in forma eklendi, gönder önce düzenleyebilirsin."
  - `state` başarılıya döndüğünde `clearBrief()` çağrılır.

- [ ] **Step 4: Tarayıcıda doğrula** (dev sunucusu, `preview_start`)

  - `sessionStorage`'a brief yazıp `/freelancerlar/projen` açılır: çipler ve liste gelir, sayfa kaynağında `noindex` vardır.
  - Bir karttan profile gidilir: form dolu gelir.
  - Çıkış yapmış haldeyken teklif iste → giriş → profile dönüş: form hâlâ dolu.
  - Konsolda hata yok.

- [ ] **Step 5: Commit**

  ```bash
  git add src/app/freelancerlar/projen src/lib/directory/brief-storage.ts src/lib/directory/brief-storage.test.ts src/app/freelancerlar/request-form.tsx src/components/freelancer-card.tsx
  git commit -m "feat: brief results page and quote form prefill"
  ```

---

### Task 5: Hero sekmesi ve metinler

**Files:**
- Create: `src/components/home/brief-form.tsx` (client)
- Modify: `src/components/home/hero-search.tsx`
- Modify: `src/lib/i18n/dictionaries/home-sections.ts` (`search` tipine ve TR/EN değerlerine yeni anahtarlar)
- Modify: `src/lib/i18n/dictionaries/home.ts` (`heroTitle` TR/EN)

**Interfaces:**
- Consumes: Task 4 `saveBrief`, `briefSchema`.
- Produces: `BriefForm({ copy }: { copy: HomeSectionsCopy["search"]["brief"] })`. Gönderimde brief `briefSchema` ile istemci tarafında doğrulanır, `saveBrief({ brief, title: "" })` çağrılır, `router.push("/freelancerlar/projen")` yapılır.

- [ ] **Step 1: Metinleri ekle**

  `search.tabs: { brief: string; category: string }` ve `search.brief: { label: string; placeholder: string; submit: string; privacy: string }`.

  | Anahtar | TR | EN |
  |---|---|---|
  | tabs.brief | Projeni anlat | Describe your project |
  | tabs.category | Kategoriden seç | Browse by category |
  | brief.label | Ne yaptırmak istiyorsun? | What do you need done? |
  | brief.placeholder | Örn: Kafemiz için sadakat uygulaması, iOS ve Android, mevcut logomuz var. | E.g. A loyalty app for our cafe, iOS and Android, we already have a logo. |
  | brief.submit | Uyan freelancer'ları göster | Show matching freelancers |
  | brief.privacy | Yazdığın metin yalnızca arama için kullanılır, saklanmaz. | Your text is only used for this search and is not stored. |
  | heroTitle | Freelancer'ı yaptığı işten seç. | Pick a freelancer by the work they've done. |

- [ ] **Step 2: `HeroSearch`'e sekmeyi ekle**

  `role="tablist"` olan iki sekme eklenir, varsayılan `brief`. "Kategoriden seç" sekmesi mevcut formu değiştirmeden gösterir. Mevcut form sayfa sunucuda çizilirken de çalışan bir GET formu olduğu için JavaScript yokken de erişilebilir kalmalı: `<noscript>` içinde kategori formu gösterilir.

- [ ] **Step 3: Tüm kontroller**

  Run: `npm run test && npm run typecheck && npm run lint`. Beklenen: hepsi geçer.

  Tarayıcıda ana sayfa kontrolü (masaüstü ve 375px): sekmeler klavyeyle gezilebilir, 19 karakterlik brief hata mesajı verir, geçerli brief `/freelancerlar/projen`'e götürür, `/en` sayfasında İngilizce metinler görünür.

- [ ] **Step 4: Commit**

  ```bash
  git add src/components/home/brief-form.tsx src/components/home/hero-search.tsx src/lib/i18n/dictionaries/home-sections.ts src/lib/i18n/dictionaries/home.ts
  git commit -m "feat: hero 'Projeni anlat' tab and new hero headline"
  ```

---

## Yayına çıkış notları (kod dışı)

- Vercel'de Web Analytics açık olmalı, yoksa `track` olayları kaybolur. Hiçbir API anahtarı gerekmez.
- Deploy `vercel deploy --prod` ile yapılır. Kullanıcının onayı olmadan yapılmaz.
