# Parça 1 — Paneller ve sade sözleşme (AGREEMENT) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Yeni `AGREEMENT` sözleşme tipiyle talep → teklif → revizyon/düzenleme → imza → revizyon hakkı akışını kurmak ve iki paneli bu akışa göre yeniden düzenlemek.

**Architecture:** Eklemeli bir migration (`AGREEMENT` tipi, 4 kolon, 2 RPC). Saf modüller (Zod şeması, belge dalı, kontrol listesi) test edilir. Server Action'lar bu modülleri ve RPC'leri çağırır. `/contracts/[id]` sayfası `product_type === 'AGREEMENT'` olunca erken dönüp yeni bir görünüm çizer, eski sözleşmeler eski görünümde kalır. Paneller mevcut `page-shell` / `dashboard-nav` kabuğu ve tokenlarla yeniden yazılır.

**Tech Stack:** Next.js App Router (Server Components + Server Actions), Supabase (Postgres, RLS, security definer RPC), Zod, Vitest, Tailwind tokenları.

**Spec:** `docs/superpowers/specs/2026-12-09-panel-redesign-design.md` (Parça 1; Parça 2–4 ayrı planlarda)

## Global Constraints

- Strict TS, `any` yok; satır tipleri `Tables<"...">`; her form/sınır Zod; mutasyon Server Action + `revalidatePath`.
- Para tam sayı kuruş. Fiyat ₺ girilir, kuruşa çevrilir, hiçbir zaman float saklanmaz.
- RLS her tabloda. Yeni RPC'ler `security definer`, `set search_path = public`, `auth.uid()` ile taraf kontrolü yapar.
- Migration `supabase db push` ile hosted projeye; sonra `npm run db:types`. Docker yok.
- Türkçe UI metni. Uydurma sayı, istatistik veya iş garantisi yok. Ödeme notu: "Ödeme taraflar arasında platform dışında yapılır; Lancerix ödemeye taraf değildir, para tutmaz ve işlemden ücret almaz."
- Revizyon sayısı 0–10, varsayılan 2. Ödeme notu ≤ 1000 karakter.
- Mevcut tokenlar (`--brand`, `bg-card`, `text-muted-foreground`...) ve `PageHeading` / `Panel` / `EmptyState` (`src/components/page-shell.tsx`). Yeni renk yok.
- Eski kod (QA, escrow, milestone, `ContractForm`) silinmez, değiştirilmez. Yalnız bağlantılar ve yönlendirmeler değişir.
- `request_revision` RPC'si zaten var (imza öncesi revizyon). İmza sonrası hak kullanımı için adı `use_revision_right`.
- Her task sonunda: `npm run test`, `npm run typecheck`, `npm run lint` yeşil.

## Review Focus

1. **Eski sözleşmeler:** QA_ONLY ya da escrow sözleşmesi `/contracts/[id]`'de eskisi gibi açılmalı. Testi Task 6'da: sayfa dalının `product_type`'a göre seçildiğinin kontrolü.
2. **Revizyon hakkı yarışı:** Hakkı 1 kalmış sözleşmede çift tıklama ya da iki sekme iki hak düşürmemeli; `revisions_used` hiçbir zaman `revisions_included`'ı geçmemeli. Kontrol DB check'iyle ve `for update` ile; SQL metin testi Task 1'de.
3. **Yetkisiz düzenleme:** İşveren ya da başka bir freelancer `update_agreement_terms` çağıramamalı. `ACTIVE` bir sözleşme düzenlenememeli. SQL metin testi Task 1'de, elle doğrulama Task 10'da.
4. **Fiyat girdisi:** "12.500,50", "12500.5", "0", "-5", "abc" girdileri. Türk biçimi kabul edilmeli, sıfır/negatif/metin reddedilmeli. Testi Task 2'de.
5. **Talepsiz ya da başkasının talebiyle form:** `/freelancer/new` talepsiz, kapanmış talep ya da başkasına ait talep id'siyle açılırsa form gösterilmemeli. Bunu `createAgreement` de sunucuda reddetmeli. `resolveOfferableRequest` testi Task 5'te.

---

### Task 1: Migration — AGREEMENT tipi, kolonlar, RPC'ler

**Files:**
- Create: `supabase/migrations/20261210000000_agreement_contracts.sql`
- Create: `src/lib/contracts/agreement-migration.test.ts`
- Modify: `src/lib/supabase/database.types.ts` (yalnız `npm run db:types` ile)

**Interfaces:**
- Produces (SQL):
  - `contracts.product_type` check: `('QA_ONLY','QA_PLUS_ESCROW','AGREEMENT')`
  - `contracts.due_date date null`, `contracts.payment_note text null check (length <= 1000)`, `contracts.revisions_included smallint null check (between 0 and 10)`, `contracts.revisions_used smallint not null default 0`, check `revisions_used >= 0 and (revisions_included is null or revisions_used <= revisions_included)`, check `product_type <> 'AGREEMENT' or revisions_included is not null`
  - `update_agreement_terms(p_contract_id uuid, p_title text, p_scope text, p_amount_kurus bigint, p_project_category project_category, p_due_date date, p_payment_note text, p_revisions_included smallint) returns contracts`: çağıran freelancer olmalı, `product_type='AGREEMENT'`, `status in ('REVISION_REQUESTED','REJECTED')`. Şartları yazar, `rejection_reason` ve `revision_note`'u null yapar, `contract_signatures`'ı siler, `document_sha256 = null`, `status='PENDING_REVIEW'`.
  - `use_revision_right(p_contract_id uuid, p_note text) returns contracts`: çağıran işveren olmalı, `AGREEMENT`, `status='ACTIVE'`, satır `for update`, `revisions_used < revisions_included`, not 5–1000 karakter. `revisions_used + 1` yazar, `contract_messages`'a `'Revizyon isteği (' || used || '/' || included || '): ' || note` ekler.
  - Her iki fonksiyona `grant execute ... to authenticated`.

- [ ] **Step 1: Write the failing test** `agreement-migration.test.ts`. SQL'i `freelancer-profiles.test.ts` gibi metin olarak okur:
  - `expect(SQL).toMatch(/product_type in \('QA_ONLY', 'QA_PLUS_ESCROW', 'AGREEMENT'\)/)`
  - `update_agreement_terms` gövdesi `freelancer_id <> v_uid`, `status not in ('REVISION_REQUESTED', 'REJECTED')`, `delete from public.contract_signatures` içerir
  - `use_revision_right` gövdesi `for update`, `revisions_used >= v_contract.revisions_included`, `client_id is distinct from v_uid` içerir
  - `revisions_used <= revisions_included` check'i var
- [ ] **Step 2:** `npx vitest run src/lib/contracts/agreement-migration.test.ts` → FAIL (dosya yok)
- [ ] **Step 3:** Migration'ı yaz. Mevcut constraint adı `contracts_product_type_check` (yoksa `\d contracts` ile bul): `drop constraint if exists` + `add constraint`. Hata kodları mevcut RPC'lerle aynı (`insufficient_privilege`, `check_violation`).
- [ ] **Step 4:** Test → PASS
- [ ] **Step 5:** `supabase db push` → migration uygulanır; `npm run db:types`; `npm run typecheck` → PASS
- [ ] **Step 6:** Hosted projede SQL ile doğrula: anon `select public.use_revision_right(gen_random_uuid(), 'deneme')` → `42501` ya da no_data_found
- [ ] **Step 7: Commit** `feat(db): AGREEMENT contract type with terms update and revision rights`

### Task 2: Teklif şeması

**Files:**
- Create: `src/lib/validations/agreement.ts`
- Create: `src/lib/validations/agreement.test.ts`

**Interfaces:**
- Produces:
  - `parseTryToKurus(input: string): number | null`: "12.500,50" → 1250050, "12500.5" → 1250050, "12500" → 1250000. Sıfır, negatif ve sayı olmayan girdi → null.
  - `agreementSchema` (z.object): `requestId` uuid, `title` 3–200, `scopeOfWork` 20–8000, `projectCategory` `ProjectCategory` enum, `amount` string → transform kuruş (null ise issue "Geçerli bir tutar yaz."), en fazla 100_000_000_00, `dueDate` `YYYY-MM-DD` ya da boş → `string | null`, `revisionsIncluded` coerce int 0–10, `paymentNote` trim ≤ 1000, boş → null.
  - `agreementUpdateSchema` = `agreementSchema.omit({ requestId: true }).extend({ contractId: z.string().uuid() })`
  - `type AgreementInput = z.infer<typeof agreementSchema>`
  - `DEFAULT_REVISIONS = 2`

- [ ] **Step 1: Write the failing test:**
  - `parseTryToKurus("12.500,50") === 1250050`, `("12500.5") === 1250050`, `("0") === null`, `("-5") === null`, `("abc") === null`
  - Geçerli girdi `amount: "15.000"` → `amount === 1500000`
  - `revisionsIncluded: "11"` → başarısız; `"0"` → 0
  - `paymentNote: "   "` → null; 1001 karakter → başarısız
  - `scopeOfWork` 19 karakter → başarısız
- [ ] **Step 2:** `npx vitest run src/lib/validations/agreement.test.ts` → FAIL
- [ ] **Step 3:** Uygula. Para çevirisinde float yok: tam ve kuruş kısımlarını ayrı parse et.
- [ ] **Step 4:** Test → PASS
- [ ] **Step 5: Commit** `feat: agreement offer schema with TRY to kurus parsing`

### Task 3: Sözleşme belgesi — AGREEMENT dalı

**Files:**
- Modify: `src/lib/contracts/document.ts` (`renderContractDocument` içindeki body seçimi, satır ~57)
- Create: `src/lib/contracts/document.test.ts`

**Interfaces:**
- Consumes: Task 1 kolonları (`due_date`, `payment_note`, `revisions_included`)
- Produces: `renderContractDocument(contract, [], parties, [])` AGREEMENT için `agreementBody(contract)` kullanır. İmza (`signing-actions.ts`) değişmez.

- [ ] **Step 1: Write the failing test.** `Contract` fixture'ı `product_type: 'AGREEMENT'`, `project_amount_kurus: 1500000`, `due_date: '2027-01-15'`, `revisions_included: 2`, `payment_note: '%50 başta'`:
  - Çıktı şunları içerir: `"Toplam bedel"` + `formatKurus(1500000)`, `"Teslim tarihi : 2027-01-15"`, `"Dahil revizyon: 2"`, `"%50 başta"` ve Global Constraints'teki ödeme maddesi (birebir)
  - Çıktı şunları içermez: `"Stopaj"`, `"Hizmet bedeli"`, `"İtiraz"`, `"AŞAMA"`
  - Aynı girdiyle iki çağrı byte byte aynı (deterministik)
  - `due_date: null` → `"Teslim tarihi : Belirtilmedi"`
- [ ] **Step 2:** Test → FAIL
- [ ] **Step 3:** `agreementBody` uygula. Header'daki "Fatura edilen" satırı AGREEMENT için çıkmaz.
- [ ] **Step 4:** Test → PASS
- [ ] **Step 5: Commit** `feat: contract document body for AGREEMENT`

### Task 4: Server Action'lar ve e-postalar

**Files:**
- Create: `src/app/(dashboard)/agreement-actions.ts`
- Modify: `src/lib/notify/email.ts` (2 yeni fonksiyon, `notifySignatureRequested` örüntüsüyle)
- Modify: `src/lib/data/project-requests.ts`

**Interfaces:**
- Consumes: Task 1 RPC'leri, Task 2 `agreementSchema` / `agreementUpdateSchema`
- Produces:
  - `resolveOfferableRequest(request: ProjectRequest | null, freelancerId: string): ProjectRequest | null` (`project-requests.ts`, saf): yalnız `status === 'OPEN' && freelancer_id === freelancerId` ise döner.
  - `createAgreement(prev: FormState, formData: FormData): Promise<FormState>`: `requireRole("FREELANCER")`, parse, talebi `getProjectRequest` + `resolveOfferableRequest` ile doğrula. `contracts` insert alanları: `product_type 'AGREEMENT'`, `client_id = request.client_id`, `client_email ''`, `company_id null`, `reference` mevcut biçimde, `project_amount_kurus`, `due_date`, `payment_note`, `revisions_included`. Sonra `convert_project_request`, sonra `notifyOfferReceived`, sonra `redirect('/contracts/<id>')`.
  - `updateAgreement(prev, formData)`: `update_agreement_terms` RPC + `notifyOfferReceived` (`revised: true`) + redirect.
  - `useRevisionRight(prev, formData)`: `use_revision_right` + `notifyRevisionRequested` + `revalidatePath`.
  - `notifyOfferReceived({ toUserId, contractId, contractTitle, freelancerName, revised }: …): Promise<SendResult>`. Konu: yeni teklifte `"Yeni teklif: <başlık>"`, düzenlemede `"Teklif güncellendi: <başlık>"`.
  - `notifyRevisionRequested({ toUserId, contractId, contractTitle, clientName, used, included })`. Konu: `"Revizyon isteği: <başlık>"`.
  - E-posta hatası işlemi bozmaz (sonuç yok sayılır, mevcut davranış gibi).

- [ ] **Step 1: Write the failing test** `src/lib/data/project-requests.test.ts`: `resolveOfferableRequest` için OPEN + doğru freelancer → satır; `CONVERTED` → null; başka freelancer → null; null → null.
- [ ] **Step 2:** Test → FAIL
- [ ] **Step 3:** `resolveOfferableRequest`, action'lar ve e-postalar
- [ ] **Step 4:** Test + typecheck → PASS
- [ ] **Step 5: Commit** `feat: agreement offer, update and revision-right actions`

### Task 5: Teklif formu ve düzenleme sayfası

**Files:**
- Create: `src/app/(dashboard)/freelancer/new/agreement-form.tsx` (client component, `useActionState`)
- Modify: `src/app/(dashboard)/freelancer/new/page.tsx` (tamamen yeniden yazılır; `ContractForm` importu kalkar, dosyası kalır)
- Create: `src/app/(dashboard)/contracts/[id]/duzenle/page.tsx`

**Interfaces:**
- Consumes: Task 4 `createAgreement`, `updateAgreement`, `resolveOfferableRequest`; Task 2 `DEFAULT_REVISIONS`
- Produces: `<AgreementForm mode="create" | "edit" defaults={…} action={…} />`
  - `defaults`: `{ requestId? , contractId?, title, scopeOfWork, projectCategory, amount, dueDate, revisionsIncluded, paymentNote }`

- [ ] **Step 1:** `page.tsx`: `requireRole("FREELANCER")`. Teklif verilebilir talep yoksa `EmptyState` gösterir: başlık "Teklif, sana gelen bir talepten hazırlanır", açıklama "Gelen Talepler'den bir talep seç.", link `/freelancer/requests`. Varsa `PageHeading` "Teklif hazırla", alt başlık spec §1.3. Varsayılanlar: başlık ve brief talepten, kategori freelancer'ın ilk `services` değerinin `SERVICE_CATALOG` üst kategorisi. Eski `listing_id` prefill'i kalkar (eski talepler artık kapsam dışı).
- [ ] **Step 2:** `agreement-form.tsx` alanları spec §1.3 sırasıyla, `Field` bileşeniyle. Fiyat `inputMode="decimal"`. Revizyon `type="number" min=0 max=10`. Gönder düğmesi pending durumunda devre dışı.
- [ ] **Step 3:** `duzenle/page.tsx`: `getContract`; yalnız freelancer, `AGREEMENT` ve `status in ('REVISION_REQUESTED','REJECTED')` ise formu `mode="edit"` ile açar, aksi halde `/contracts/<id>`'ye `redirect`. Üstte işverenin revizyon notu ya da red gerekçesi gösterilir.
- [ ] **Step 4:** `npm run typecheck && npm run lint` → PASS. Tarayıcıda `/freelancer/new` talepsiz açılınca boş durum gösterilir.
- [ ] **Step 5: Commit** `feat: single-page offer form and offer editing`

### Task 6: Sözleşme detayı — AGREEMENT görünümü

**Files:**
- Create: `src/app/(dashboard)/contracts/[id]/agreement-view.tsx` (server component)
- Create: `src/app/(dashboard)/contracts/[id]/revision-rights.tsx` (client; form `useRevisionRight`)
- Modify: `src/app/(dashboard)/contracts/[id]/page.tsx` (`getContract`'tan hemen sonra `if (contract.product_type === "AGREEMENT") return <AgreementView … />`)
- Modify: `src/lib/data/contracts.ts` (`contractActionState`)
- Create: `src/lib/data/contract-action-state.test.ts`

**Interfaces:**
- Consumes: `SignContract`, `ContractActions` (yalnız `["DRAFT","PENDING_SIGNATURES","PENDING_REVIEW"]` + işveren), `MessageThread`, `listMessages`, `ContractStatusBadge` (page.tsx'ten `agreement-view.tsx`'in import edebileceği bir yere taşınır; görünüm aynı kalır)
- Produces: `contractActionState` export edilir. AGREEMENT için:
  - imzalamamış taraf + `DRAFT | PENDING_SIGNATURES | PENDING_REVIEW` → "İmzanı bekliyor"
  - freelancer + `REVISION_REQUESTED` → "Revizyon istendi"
  - freelancer + `REJECTED` → "Teklif reddedildi"
  - `ACTIVE` → null (başlangıç tarihi/teslim uyarıları AGREEMENT'a uygulanmaz)

- [ ] **Step 1: Write the failing test** `contract-action-state.test.ts`. Fixture'lar `Contract` tipinden:
  - AGREEMENT ACTIVE, `planned_start_date: null` → `null` (eskisi "Başlangıç tarihi belirle" dönerdi)
  - AGREEMENT `PENDING_REVIEW`, client, `hasSigned: false` → `label "İmzanı bekliyor"`
  - AGREEMENT `REJECTED`, freelancer → `"Teklif reddedildi"`
  - QA_ONLY ACTIVE, `planned_start_date: null` → hâlâ `"Başlangıç tarihi belirle"` (eski davranış korunur)
- [ ] **Step 2:** Test → FAIL
- [ ] **Step 3:** `contractActionState`'e AGREEMENT dalı (fonksiyonun en başında) + export
- [ ] **Step 4:** Test → PASS
- [ ] **Step 5:** `AgreementView`'i spec §1.4'e göre yaz:
  - Durum şeridi: 3 adım (Teklif gönderildi / İmza bekliyor / İmzalandı) + REJECTED ve REVISION_REQUESTED kutuları (mevcut renkler)
  - "Teklif" paneli
  - "İmzalar" paneli
  - İmza öncesi işverende `ContractActions`
  - Freelancer'da REVISION_REQUESTED veya REJECTED iken "Teklifi düzenle" linki → `/contracts/<id>/duzenle`
  - ACTIVE iken `RevisionRights` (`kalan = included - used`; işverende not alanı + "Revizyon iste"; hak 0 ise spec'teki metin; freelancer'da yalnız sayaç)
  - Mesajlar
  - Tahkim linki, WorkflowDiagram ve ücret satırları yok
- [ ] **Step 6:** typecheck + lint → PASS. Tarayıcıda mevcut bir QA_ONLY sözleşme eski görünümle açılır.
- [ ] **Step 7: Commit** `feat: simple agreement contract view with revision rights`

### Task 7: Freelancer paneli

**Files:**
- Create: `src/lib/directory/listing-checklist.ts`, `src/lib/directory/listing-checklist.test.ts`
- Modify: `src/app/(dashboard)/freelancer/page.tsx` (yeniden yazılır)
- Modify: `src/app/(dashboard)/freelancer/profile/page.tsx:67-69` (inline kontrol listesi yerine helper)
- Modify: `src/app/(dashboard)/freelancer/requests/page.tsx`, `src/components/project-request-card.tsx` (metin + "Teklif hazırla" CTA)

**Interfaces:**
- Produces: `listingChecklist(p: { headline: string | null; bio: string | null; services: string[] | null; referenceCount: number; isListed: boolean }): { items: { key: "headline" | "bio" | "services" | "reference" | "listed"; ok: boolean; label: string }[]; readyToList: boolean }`. Eşikler DB trigger'ıyla aynı: headline trim ≥ 2, bio trim ≥ 20, services ≥ 1, reference ≥ 1. `readyToList` ilk dört madde tamamsa true.

- [ ] **Step 1: Write the failing test:**
  - Hepsi dolu, `isListed: false` → `readyToList: true`, listed maddesi `ok: false`
  - bio 19 karakter → bio `ok: false`, `readyToList: false`
  - `services: null` → services `ok: false`
- [ ] **Step 2:** Test → FAIL
- [ ] **Step 3:** Helper → PASS. Profil sayfası bu helper'ı kullanır.
- [ ] **Step 4:** Genel Bakış'ı spec §1.5 taslağına göre yeniden yaz:
  - selamlama + "Profilimi gör" (yayındaysa `/freelancerlar/<publicId>`)
  - profil durumu kartı (yayında / öne çıkıyor tarihi / Pro rozeti ya da kontrol listesi)
  - teklif bekleyen talepler (`status === 'OPEN'`, en fazla 3, "Teklif hazırla" → `/freelancer/new?request=<id>`)
  - cevap bekleyen teklifler (AGREEMENT, `needsAction` ya da `PENDING_REVIEW`)
  - aktif sözleşmeler (ACTIVE, revizyon kullanımı `used/included`)
  - Referans sayacı bu parçada mevcut haliyle `refCount / limit` kalır; Parça 3 kategori bazlı yapar.
- [ ] **Step 5:** Gelen Talepler alt başlığı: "Müşterilerin senden teklif istediği işler. Fiyatı ve kapsamı teklifte sen yazarsın." (çoklu teklif cümlesi Parça 2'de eklenir). Kartta OPEN için "Teklif hazırla".
- [ ] **Step 6:** test + typecheck + lint → PASS
- [ ] **Step 7: Commit** `feat: freelancer panel around profile, requests and offers`

### Task 8: İşveren paneli

**Files:**
- Modify: `src/app/(dashboard)/client/page.tsx` (yeniden yazılır)
- Modify: `src/app/(dashboard)/client/requests/page.tsx`
- Create: `src/app/(dashboard)/client/contracts/page.tsx` (`freelancer/contracts/page.tsx`'in aynası, `listContracts("client", …)`)
- Modify: `src/app/(dashboard)/layout.tsx` (`CLIENT_NAV`)

**Interfaces:**
- Consumes: `listContracts`, `listOutgoingRequests`, `ContractList`, `NeedsActionList`
- Produces: `CLIENT_NAV` = Genel Bakış `/client`, Freelancer Bul `/freelancerlar`, Tekliflerim `/client/requests`, Sözleşmeler `/client/contracts`, Hesap & Ayarlar `/profil`

- [ ] **Step 1:** Genel Bakış spec §1.6:
  - İmzanı bekleyen teklifler: AGREEMENT, `needsAction` dolu. Başlık, freelancer, `Money`, `due_date`, "İncele".
  - Taleplerin: `listOutgoingRequests`, durum etiketleri OPEN "Cevap bekliyor", CONVERTED "Teklif geldi", DECLINED "Reddetti".
  - Aktif sözleşmeler: "N revizyon hakkın kaldı".
  - Hiç talep yoksa 3 adımlı boş durum.
  - `listMilestones` importu ve "Ödeme bekleyen aşamalar" kalkar.
  - Çoklu freelancer ve karşılaştırma görünümü Parça 2'de gelir.
- [ ] **Step 2:** Tekliflerim:
  - `PageHeading` "Tekliflerim", alt başlık "Freelancer'lardan istediğin teklifler ve durumları."
  - `ProjectRequestForm` importu kalkar, dosya kalır.
  - Boş durum: "Henüz teklif istemedin", "Freelancer bul" linki.
  - Kartta freelancer profil linki, CONVERTED ise "Teklifi aç".
- [ ] **Step 3:** `/client/contracts` sayfası ve nav
- [ ] **Step 4:** typecheck + lint → PASS
- [ ] **Step 5: Commit** `feat: client panel around requests, offers and contracts`

### Task 9: Eski sayfa yönlendirmeleri ve belgeler

**Files:**
- Modify: `src/app/(dashboard)/freelancer/{earnings,invoices,settings,listings}/page.tsx` → gövde `permanentRedirect("/freelancer")`
- Modify: `src/app/(dashboard)/client/{approvals,company,invoices}/page.tsx` → `permanentRedirect("/client")`
- Modify: `PRODUCT.md`, `CLAUDE.md` (marketplace bölümü)

- [ ] **Step 1:** Her sayfanın default export'u `requireRole` sonrası `permanentRedirect` çağırır. Eski bileşen dosyaları ve aksiyonlar dokunulmadan kalır. Kullanılmayan importlar lint için temizlenir.
- [ ] **Step 2:** `grep -rn "freelancer/earnings\|freelancer/invoices\|freelancer/settings\|client/approvals\|client/company\|client/invoices" src/app src/components` → kalan link yok. Admin sayfalarındaki linkler hariç; admin bu sayfaları görmez çünkü `requireRole` admin'i zaten yönlendirir. Kontrol et.
- [ ] **Step 3:** PRODUCT.md: Users / Purpose / Capabilities profil modeline, "ödeme platform dışında, ücret yok", AGREEMENT akışı. CLAUDE.md marketplace bölümüne AGREEMENT, `update_agreement_terms`, `use_revision_right`, yönlendirilen sayfalar.
- [ ] **Step 4:** test + typecheck + lint → PASS
- [ ] **Step 5: Commit** `chore: redirect legacy panel pages, document agreement flow`

### Task 10: Uçtan uca doğrulama

- [ ] **Step 1:** `npm run test && npm run typecheck && npm run lint` → hepsi PASS
- [ ] **Step 2:** Dev server'ı preview ile aç. Test hesaplarıyla (freelancer + client, proje seed/test değerleri):
  - işveren profil sayfasından teklif ister
  - freelancer `/freelancer/new?request=` ile teklif gönderir (işveren e-posta logu)
  - işveren revizyon ister
  - freelancer düzenler
  - işveren imzalar, freelancer imzalar → ACTIVE
  - işveren 2 revizyon hakkını kullanır → düğme kapanır
- [ ] **Step 3:** Mevcut bir QA_ONLY sözleşmesi eski görünümle açılır. `/freelancer/earnings` ve `/client/invoices` Genel Bakış'a yönlenir.
- [ ] **Step 4:** Hosted DB: `select revisions_used, revisions_included from contracts where id = …` → `used <= included`. İşveren oturumuyla `update_agreement_terms` çağrısı → yetki hatası.
- [ ] **Step 5:** Ekran görüntüleriyle kullanıcıya rapor
