# Paneller, sade sözleşme, çoklu teklif, kategori referansları, admin eşleşmeleri

Tarih: 2026-12-09 · Durum: taslak, onay bekliyor

## Neden

Paneller ~3 ay önceki ürüne göre kurulmuş: hakemlik, teslimat mührü, QA,
escrow aşamaları, platform faturası. Ürün artık yalnızca bir pazaryeri:
freelancer kategorileri ve referans projeleriyle bulunur, işveren seçtiği
freelancer'lardan teklif ister, fiyat ve kapsam teklifte netleşir, tek bir
sözleşme imzalanır. Kurucu kararları (2026-12-09):

- **Ödeme platform dışında.** Lancerix işlemlerden ücret almaz, para tutmaz;
  işi imzalı sözleşme ve revizyon hakkı takibiyle biter.
- **Freelancer kendi müşterisini davet etmez;** işveren freelancer'ı seçer.
- **Bir talep en fazla 3 freelancer'a gider, her freelancer o talebe en fazla
  3 teklif verir, yalnız bir teklif imzalanır** (aynı projede birden fazla
  freelancer = dolandırıcılık riski).
- **Sözleşmede dahil revizyon sayısı** olur; imzadan sonra işveren kullanır.
- **Freelancer yetkin kategorilerini seçer, kategori başına en fazla 3
  referans proje;** kural herkese eşit (Pro'ya bağlı değil).
- **Admin, hangi işveren ID'nin hangi freelancer ID ile hangi kategoride
  çalıştığını görür.**

Kullanıcı bugün sözleşmeyi açtığında eski ürüne düşüyor (aşama kartları, QA,
teslimat, itiraz sayacı, tahkim kaydı); bu tasarım akışın tamamını yeni
modele çeker.

## Hedefler

- Her iki panel tek akışı anlatır: bul/bulun → teklif → sözleşme → imza →
  revizyon hakları.
- Freelancer paneli: profili yayına almak, gelen talebe teklif vermek.
- İşveren paneli: freelancer bulmak, talepleri ve gelen teklifleri
  karşılaştırmak, birini imzalamak.
- Tek imza kuralı veritabanı düzeyinde garanti edilir, UI'ya güvenilmez.

## Hedef dışı

- Ödeme, aşama, fatura, kazanç, teslimat takibi; revizyonun "tamamlandı"
  işaretlenmesi; imzalı sözleşmenin değiştirilmesi.
- Freelancer'ın talep olmadan sözleşme başlatması / e-postayla davet.
- Yeni görsel dil: mevcut tokenlar (`--brand`, Outfit / Plus Jakarta Sans,
  `globals.css`) ve `page-shell` / `dashboard-nav` kabuğu korunur.
- Eski tabloları/kodu silmek (yaklaşım C).

## Anti-hedefler

- Uydurma sayı, istatistik, kazanç, yorum; iş garantisi vaadi.
- Eski (QA_ONLY / escrow) sözleşmelerin açılamaz hale gelmesi.
- Panellerden eski ürüne (tahkim, mühür, QA, escrow, fatura) link kalması.
- Aynı talepten iki imzalı sözleşme çıkabilmesi.

## Kısıtlar

- CLAUDE.md: eski kod çalışır, üzerine inşa edilmez; RLS her tabloda; strict
  TS, `any` yok, `Tables<>`; her form Zod; mutasyon Server Action +
  `revalidatePath`; para tam sayı kuruş; pgcrypto fonksiyonları
  `extensions.` ile.
- Migration'lar hosted Supabase'e `supabase db push` ile; Docker yok.
  `database.types.ts` sonra yeniden üretilir.
- `sign_contract` kriter/QA şartını yalnız `product_type = 'QA_ONLY'` için
  arar; `contracts.product_type` check'i bugün `QA_ONLY`, `QA_PLUS_ESCROW`.
- Freelancer bir sözleşmeyi RLS gereği yalnız `DRAFT` iken düzenleyebilir
  (`init.sql:818-820`); `resubmit_contract` şartları değiştirmez.
- `convert_project_request` yalnız `OPEN` talebi kabul eder.
- E-posta: `src/lib/notify/email.ts`.

## Yaklaşımlar

- **A) Sadece paneller:** metin ve Genel Bakış yenilenir, sözleşme eski
  kalır. Kullanıcı sözleşmede eski ürüne düşer.
- **B) Paneller + sade sözleşme (SEÇİLDİ):** yeni `AGREEMENT` tipi, sade
  sihirbaz/detay; eski sözleşmeler eski görünümle açılır; eklemeli
  migration'lar. Kurucu B'yi seçti; sonraki kararlar (çoklu teklif, revizyon,
  kategori) B'nin üstüne eklendi.
- **C) B + veri modeli temizliği:** reddedildi; riskli ve "eski kod çalışsın"
  kuralıyla çelişir.

## Uygulama sırası

Dört parça, bu sırayla, her biri ayrı commit (ve gerekiyorsa ayrı
migration). Her parça kendi başına çalışır durumda bırakılır.

1. Paneller + sade sözleşme + revizyon hakkı + imzaya hazır e-postası
2. Çoklu teklif ve tek imza kuralı
3. Kategori bazlı referanslar
4. Admin eşleşme görünümü

---

## Parça 1 — Paneller ve sade sözleşme

### 1.1 Veri

Migration (eklemeli):

- `contracts.product_type` check'ine `'AGREEMENT'`.
- `contracts` yeni nullable kolonlar: `due_date date`, `payment_note text`
  (≤ 1000), `revisions_included smallint` (0–10, AGREEMENT için zorunlu,
  uygulama katmanında + check), `revisions_used smallint not null default 0`
  (`revisions_used <= revisions_included`).
- `update_agreement_terms(p_contract_id, p_title, p_scope, p_amount_kurus,
  p_due_date, p_payment_note, p_revisions_included)` security definer: yalnız
  freelancer, yalnız AGREEMENT, yalnız `REVISION_REQUESTED` veya `REJECTED`
  (bkz. Parça 2 teklif sayacı); şartları yazar, imzaları temizler,
  `PENDING_REVIEW` yapar.
- `request_revision(p_contract_id, p_note)` security definer: yalnız işveren,
  yalnız AGREEMENT + `ACTIVE`, `revisions_used < revisions_included`; sayacı
  artırır ve notu sözleşme mesajı olarak ekler (mevcut mesaj tablosu).
- AGREEMENT milestone, kriter, faz, QA satırı oluşturmaz. Platform ücreti /
  stopaj kolonları default'larında kalır, hiçbir yerde gösterilmez.

### 1.2 Sözleşme belgesi

`renderContractDocument` için AGREEMENT dalı: taraflar (ad + public ID),
başlık, kategori, kapsam, toplam fiyat, teslim tarihi, dahil revizyon sayısı,
ödeme notu ve şu madde: "Ödeme taraflar arasında platform dışında yapılır;
Lancerix ödemeye taraf değildir, para tutmaz ve işlemden ücret almaz."
Ücret, stopaj, itiraz süresi, aşama maddesi yok. İmzalanan hash bu metindir.

### 1.3 Teklif formu (`/freelancer/new?request=<id>`)

- Yeni, tek sayfalık form. Eski `ContractForm` dosyada kalır, kullanılmaz.
- Yalnız kendisine gelen, teklif verilebilir bir talepten açılır. Talepsiz
  açılırsa: "Teklif, sana gelen bir talepten hazırlanır" + Gelen Talepler
  linki.
- Alanlar: başlık (talepten), kapsam (talebin brief'iyle dolu), kategori
  (freelancer'ın kategorileri arasından; talepte kategori yoksa seçilir),
  toplam fiyat (₺ → kuruş), teslim tarihi, dahil revizyon sayısı (0–10,
  varsayılan 2), ödeme notu (isteğe bağlı, ör. "%50 başta, %50 teslimde").
- Aynı form revizyon/ret sonrası düzenleme için de açılır
  (`/contracts/[id]/duzenle` ya da sözleşme sayfasında satır içi; builder
  seçer) ve `update_agreement_terms`'i çağırır.
- Başlık "Teklif hazırla"; alt başlık "Fiyatı ve kapsamı yaz, müşteri
  inceleyip imzalasın. Ödeme aranızda yapılır."
- Gönderilince işverene e-posta: "<freelancer> sana teklif gönderdi",
  sözleşme linkiyle. Düzenleyip yeniden gönderince de aynı e-posta.

### 1.4 Sözleşme detayı (`/contracts/[id]`)

- `product_type === 'AGREEMENT'` → yeni sade görünüm; aksi halde mevcut
  görünüm aynen.
- Sade görünüm:
  - Başlık, karşı taraf (profil linki), kategori, durum rozeti.
  - Durum şeridi: Teklif gönderildi → İmza bekliyor → İmzalandı;
    `REVISION_REQUESTED` / `REJECTED` mevcut uyarı kutularıyla.
  - "Teklif" paneli: kapsam, toplam fiyat, teslim tarihi, dahil revizyon,
    ödeme notu, "Ödeme platform dışında, Lancerix ücret almaz" notu.
  - "İmzalar": mevcut `SignContract`.
  - İmza öncesi işveren: Revizyon iste / Reddet (mevcut `ContractActions`).
    Freelancer: "Teklifi düzenle" (teklif hakkı kaldıysa, Parça 2).
  - İmza sonrası "Revizyon hakları" paneli: "2 / 3 kaldı"; işverende
    "Revizyon iste" (not alanı), hak bitince düğme kapanır ve "Dahil
    revizyonlar bitti; ek revizyonu freelancer'la konuşun" yazar.
    Freelancer'a revizyon isteği e-postası.
  - Mesajlar: mevcut `MessageThread`.
- Gizlenenler: Tahkim & Bilirkişi linki, WorkflowDiagram, milestone/QA/
  teslimat/kriter panelleri, ücret/stopaj/itiraz satırları, şirket fatura
  satırı, başlangıç tarihi kartları.

### 1.5 Freelancer paneli

Menü aynı: Genel Bakış, Profilim, Gelen Talepler, Sözleşmeler, Pro Üyelik,
Hesap & Ayarlar.

Genel Bakış:

```
Merhaba, <ad>                                   [Profilimi gör ↗]
┌ Profil durumu ───────────────────────────────────────────────┐
│ ● Yayında · Öne çıkıyor (14 Ara'ya kadar) · Pro              │
│   yayında değilse kontrol listesi:                           │
│   ✓ Başlık  ✓ Hakkında (20+ karakter)  ✓ Kategori            │
│   ○ Bir referans proje   ○ Yayına al        [Profili tamamla] │
│ Kategoriler: Web (2/3) · Mobil (0/3)                          │
└──────────────────────────────────────────────────────────────┘
Teklif bekleyen talepler (n)                          Tümü →
  <başlık> · <işveren ID> · 2 gün önce · 1/3 teklif  [Teklif hazırla]
Cevap bekleyen tekliflerin
  <başlık> · İmza bekliyor / Revizyon istendi
Aktif sözleşmeler                                      Tümü →
  <başlık> · revizyon 1/3 kullanıldı
```

- Kontrol listesi DB'nin yayın şartlarını birebir yansıtır.
- "Profilimi gör" yayındaysa `/freelancerlar/<publicId>`.
- Boş durumlar yol gösterir; veri olmayan hiçbir sayı yok.

Gelen Talepler: alt başlık "Müşterilerin senden teklif istediği işler. En
fazla 3 teklif verebilirsin; müşteri yalnız bir teklifi imzalar." Kartta
teklif sayacı ve "Teklif hazırla". Talep başka bir teklifle kapandıysa
"Müşteri başka bir teklifle ilerledi" etiketi. Faz/kabul kriteri ifadeleri
kalkar.

### 1.6 İşveren paneli

Menü: Genel Bakış, Freelancer Bul, Tekliflerim, Sözleşmeler (yeni
`/client/contracts`, freelancer listesinin aynası), Hesap & Ayarlar. Şirket
Bilgileri ve Faturalar menüden çıkar.

Genel Bakış:

```
Genel Bakış                                     [Freelancer bul]
İmzanı bekleyen teklifler
  <başlık> · <freelancer> · ₺12.000 · 14 gün    [İncele]
Taleplerin
  <başlık> · 3 freelancer'a gitti · 2 teklif geldi  [Karşılaştır]
Aktif sözleşmeler
  <başlık> · <freelancer> · 2 revizyon hakkın kaldı
— hiç talep yoksa —
  1 Freelancer seç → 2 Teklif iste → 3 Birini imzala   [Freelancer bul]
```

"Ödeme bekleyen aşamalar" kalkar.

Tekliflerim (`/client/requests`): "Geliştirici çağır" formu kalkar. Her
talep bir kart: başlık, gönderildiği freelancer'lar ve her birinin durumu
(Cevap bekliyor / Teklif geldi: fiyat, teslim tarihi, revizyon / Reddetti /
Kapandı), "Teklifi aç". Teklifler yan yana karşılaştırılabilir (fiyat, teslim,
revizyon).

### 1.7 Eski sayfalar

Freelancer `earnings`, `invoices`, `settings`, `listings` ve işveren
`approvals`, `company`, `invoices` → ilgili Genel Bakış'a
`permanentRedirect`. Dosyalar ve aksiyonlar silinmez; panellerdeki linkler
kalkar. Admin menüsü yalnız Parça 4'teki eklemeyle değişir.

---

## Parça 2 — Çoklu teklif ve tek imza

### 2.1 Model

- Bir **proje** = işverenin bir kez yazdığı başlık + brief (+ isteğe bağlı
  kategori). Yeni tablo `project_request_groups` (client_id, title, brief,
  category, status `OPEN | SIGNED | CLOSED`, signed_contract_id, created_at);
  RLS: işveren kendi grubunu, admin hepsini görür.
- `project_requests` satırı = projenin bir freelancer'a gidişi; yeni kolon
  `group_id` (eski satırlar için migration'da tek kişilik grup üretilir).
  Bir grupta en fazla 3 satır; aynı freelancer bir grupta bir kez.
- **Teklif** = AGREEMENT sözleşmesinin her gönderimi. Bir talep satırı en
  fazla bir sözleşmeye bağlanır; sözleşmede `offer_count smallint` (ilk
  gönderim 1, her `update_agreement_terms` +1, en fazla 3). Hak bitince
  düzenleme kapanır; son teklif de reddedilirse talep satırı `DECLINED`
  olur.
- Talep durumuna `CLOSED` eklenir (başka teklif imzalandı / işveren kapattı).

### 2.2 İstek akışı

- Profil sayfasındaki "Teklif iste" kutusu: başlık + brief yazılır; "Bu
  projeyi 2 freelancer'a daha gönderebilirsin" ile en fazla 2 kişi daha
  eklenebilir (public ID ile ya da dizinden "teklif listeme ekle"; builder
  basit olanı seçer, öneri: profilde "listeye ekle", Tekliflerim'den
  gönder).
- `create_project_request` grup + satırları tek transaction'da oluşturur.
  Günlük 5 sınır **grup** başına sayılır.
- Freelancer talebi reddedebilir (mevcut decline) ya da teklif hazırlar.

### 2.3 Tek imza kuralı (DB)

- `sign_contract`'a AGREEMENT için ek kontroller:
  - İşveren imzası: grubun `status = OPEN` olmalı ve işverenin bu gruptaki
    başka bir sözleşmede imzası olmamalı.
  - Sözleşme `ACTIVE` olduğunda aynı transaction'da: grup `SIGNED` +
    `signed_contract_id`; gruptaki diğer talep satırları `CLOSED`; onlara
    bağlı imzasız sözleşmeler `TERMINATED`.
- Kısmi unique index: bir grupta yalnız bir `ACTIVE` sözleşme (sözleşmede
  `request_group_id` kolonu ya da talep üzerinden; builder seçer, ama kural
  index/constraint ile korunmalı, yalnız fonksiyon koduyla değil).
- Kapanan freelancer'lara e-posta: "Müşteri bu proje için başka bir teklifle
  ilerledi."

---

## Parça 3 — Kategori bazlı referanslar

- Kategori = mevcut `profiles.services` değerleri (`SERVICE_CATALOG`).
  Freelancer en fazla **3 kategori** seçer (herkese eşit; sayı benim önerim,
  değiştirilebilir).
- `profile_references.service text not null` (değer freelancer'ın
  `services` dizisinde olmalı). Migration mevcut referansları freelancer'ın
  ilk kategorisine atar.
- `enforce_reference_limit`: Pro'ya bakmadan, kategori başına 3. Kategori
  çıkarılırsa o kategorinin referansları silinmez ama gizlenir mi, engellenir
  mi: **kategoriyi kaldırma, o kategoride referans varken engellenir**
  ("Önce bu kategorideki projeleri taşı ya da sil").
- Yayın şartı: en az bir kategori ve o kategorilerden birinde en az bir
  referans (mevcut trigger güncellenir).
- Profilim sayfası kategoriye göre gruplanır: her kategori başlığı altında
  0–3 proje ve "Proje ekle". Public profil de kategoriye göre gruplar.
- Pro: "20 referans" vaadi her yerden kalkar (Pro sayfası, ana sayfa
  fiyatlandırma, CLAUDE.md, PRODUCT.md, testler). Pro = rozet + listede önce
  çıkma.

---

## Parça 4 — Admin eşleşme görünümü

- `/admin/eslesmeler`, admin menüsüne "Eşleşmeler".
- Satır = bir AGREEMENT sözleşmesi: işveren public ID, freelancer public ID,
  kategori, proje başlığı, durum, teklif no, imza tarihi, revizyon kullanımı.
- Filtre: kategori, durum, işveren/freelancer ID araması.
- Grup görünümü: bir projeye giden 3 freelancer ve teklif durumları.
- Bir grupta birden fazla `ACTIVE` sözleşme varsa satır kırmızı işaretlenir
  (Parça 2 bunu engeller; bu bir alarm).
- Okumalar `is_admin()` gated security definer fonksiyon veya admin RLS
  üzerinden.

---

## Belgeler

`PRODUCT.md` ve CLAUDE.md'nin marketplace bölümü: AGREEMENT tipi, ödeme
platform dışında / ücret yok, çoklu teklif + tek imza, revizyon hakları,
kategori başına 3 referans, Pro'nun yeni içeriği, admin eşleşmeleri.

## Doğrulama

- Testler: AGREEMENT Zod şeması; `renderContractDocument` AGREEMENT dalı
  (ödeme maddesi var, ücret/aşama yok); kontrol listesi hesaplaması; tek
  imza kuralı (ikinci ACTIVE engellenir), teklif sayacı (4. teklif
  reddedilir), kategori sınırı (4. referans reddedilir), revizyon sayacı
  (hak bitince reddedilir). DB kuralları hosted projede SQL ile denenir.
- `npm run test`, `typecheck`, `lint`; migration'lar `supabase db push`.
- Tarayıcıda uçtan uca: işveren 3 freelancer'a talep → ikisi teklif verir →
  biri revizyon sonrası düzenler → işveren birini imzalar → diğerleri
  kapanır → işveren revizyon ister → admin eşleşmede görür. Eski bir
  QA_ONLY sözleşme hâlâ eski görünümle açılır.

## Builder'a bırakılanlar

Bileşen bölünmesi, kart/rozet görsel detayı (mevcut tokenlarla),
`NeedsActionList` uyarlaması, teklif düzenleme formunun yeri, birden çok
freelancer seçme UI'sının ayrıntısı (§2.2 önerisi), grup–sözleşme bağının
kolon olarak nerede tutulacağı (§2.3), yönlendirme ince ayarı, e-posta
metinleri.

## Kurucu yerine verilen kararlar (kontrol et)

1. Kategori üst sınırı 3.
2. Günlük 5 talep sınırı proje (grup) başına.
3. Varsayılan revizyon sayısı 2, aralık 0–10.
4. Revizyon "tamamlandı" işaretlenmez; yalnız sayılır.
5. Her teklif düzenlemesi 3 teklif hakkından birini yer.
6. Mevcut referanslar ilk kategoriye atanır; referansı olan kategori
   kaldırılamaz.
7. İşverene teklif geldiğinde, freelancer'a revizyon isteğinde ve kapanan
   tekliflerde e-posta gider.
