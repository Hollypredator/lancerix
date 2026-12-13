# "Projeni anlat" — brief'e uyan freelancer'lar (tasarım notu)

Tarih: 2026-12-14 · Durum: onaylandı (2026-12-14). Güncelleme: brief'ler API anahtarı ve yapay zekâ olmadan çözümlenir.

## Neden

Bugün müşteri freelancer'ı kategori ve hizmet seçerek buluyor. Ne istediğini
biliyor ama hangi hizmet adına denk geldiğini bilmiyor olabilir ("kafeme
uygulama" → mobil uygulama mı, UI tasarımı mı?). Edvido gibi platformlar
brief'i alıp kendileri eşleştiriyor ve 4-5 ajansa dağıtıyor.

Biz brief'i alıp **aday listesini daraltıyoruz, seçimi müşteriye bırakıyoruz.**
Talep yine tek bir freelancer'a gidiyor. Konumlandırma bozulmuyor:

> Projeni anlat, işine uyanları gösterelim. Seçen yine sen ol.

Başarı ölçütü (kapsam kuralı): brief yazan müşterilerin daha çoğu bir
freelancer'a teklif talebi gönderiyor mu?

## Kapsam dışı

- Platformun tek bir "en iyi" kişiyi seçmesi ya da talebi birden çok kişiye göndermesi.
- "En iyi eşleşme", "%95 uyum" gibi puanlar ve iddialar. Az profil varken bunlar doğru olmaz.
- Brief'lerin teklif gönderilmeden saklanması.
- Gömme (embedding) veya vektör araması. Profil sayısı birkaç yüzü geçene kadar gerek yok.
- Yapay zekâ ya da dış API çağrısı. Çözümleme tamamen sunucudaki sözlük ve Postgres ile yapılır, anahtar gerekmez.

## Akış

1. **Giriş:** Ana sayfa hero'sunda mevcut kategori/hizmet arama kutusunun
   üstüne bir sekme gelir: **"Projeni anlat"** (varsayılan) | "Kategoriden seç".
   "Projeni anlat" sekmesi tek bir metin alanı ve "Uyan freelancer'ları göster"
   düğmesinden oluşur. Örnek metin: "Kafemiz için sadakat uygulaması, iOS ve
   Android, mevcut logomuz var." En az 20, en çok 1.000 karakter.
2. **Çözümleme (sunucu, anahtarsız):** Brief'ten şunlar çıkarılır:
   - 0-3 hizmet, yalnızca `SERVICE_CATALOG` değerleri içinden. Katalog etiketleri ve bir eş anlamlılar sözlüğü brief içinde aranır;
   - teklif formu için kısa bir başlık önerisi: brief'in ilk cümlesi, en çok 80 karakter.

   Hiç hizmet bulunamazsa hizmet filtresi olmadan aranır. Uygun profilleri bulan asıl iş zaten 3. adımdaki tam metin aramasıdır.
3. **Sonuç sayfası** `/freelancerlar/projen` (noindex):
   - Üstte: "Brief'ine göre: Mobil Uygulama, UI Tasarımı". Hizmetler çip olarak
     görünür, müşteri çıkarabilir veya ekleyebilir; liste buna göre yenilenir.
   - Liste: mevcut `freelancer-card` kullanılır. Brief'e benzeyen referansı olan
     kartta tek satır görünür: **"Benzer iş: Kafe sadakat uygulaması"**.
   - Ücretli öne çıkarılanlar mevcut "ücretli öne çıkarma" şeridinde, ayrı ve
     etiketli durur, uygunluk listesine karışmaz.
   - Başlık: **"Brief'ine uyan freelancer'lar"**. "En iyi" ya da "best fit" yazılmaz.
4. **Seçim ve teklif:** Müşteri bir karta tıklar, profil sayfasına gider. Oradaki
   "Teklif iste" formunun başlık ve açıklama alanları brief ve başlık önerisiyle
   dolu gelir. Müşteri düzenleyip gönderir: mevcut `requestFromProfile` ve
   `create_project_request` aynen kullanılır.
5. **Giriş yapmamış müşteri:** Brief ve başlık tarayıcının `sessionStorage`'ında
   tutulur. Kayıt veya giriş sonrası profil sayfasına dönünce form yine dolu
   gelir. Brief URL'ye konmaz.

## Sıralama kuralı

Aday havuzu: seçilen hizmetlerden en az birini veren, yayındaki profiller.

1. **Uygunluk puanı:** Postgres tam metin araması (`turkish` yapılandırması).
   Brief şunlarla karşılaştırılır:
   - referans başlığı ve açıklaması (ağırlık A),
   - profil başlığı (B),
   - tanıtım metni (C).

   Kartta gösterilen "Benzer iş", puanı en yüksek referanstır. Eşik altında
   kalırsa satır hiç gösterilmez.
2. **Eşitlikte:** Pro önce, sonra en yeni. Bu, dizindeki "Pro önce" sözünü korur.
   Ama Pro olmak, brief'e benzer referansı olan bir profili geçemez.
3. Sayfa başına 24 profil, mevcut sayfalama kullanılır.

**Siralama-politikasi sayfası güncellenir.** Eklenecek madde: "Projeni anlat
sonuçlarında önce brief'ine benzeyen referans projesi olanlar, eşitlikte Pro
üyeler gösterilir. Ücretli öne çıkarma ayrı şeritte, etiketli durur." CLAUDE.md
kuralı gereği sıralama değiştiğinde bu sayfa da değişmeli.

## Teknik

- **Yeni RPC** `public_brief_candidates(p_services text[], p_query text,
  p_limit int, p_offset int)`:
  - security definer, `public_freelancers` ile aynı kolonları döner, artı
    `match_rank real` ve `match_reference text`;
  - uuid, e-posta ve iban dönmez;
  - `p_query`, `websearch_to_tsquery('turkish', ...)` ile kullanılır;
  - `anon` ve `authenticated` rollerine izin verilir.

  Tablo değişikliği yok. İndeks gerekirse sonra eklenir, birkaç yüz profilde
  sorun olmaz.
- **Hizmet çözümleme** `src/lib/directory/brief-match.ts`: saf ve senkron bir
  fonksiyondur, ağ çağrısı yapmaz.
  - Metin `tr` yerelinde küçük harfe çevrilir, Türkçe karakterler korunur.
  - Her katalog etiketi ve her hizmetin eş anlamlıları kelime başında aranır.
    Böylece "uygulaması", "uygulama" ile eşleşir.
  - Eşleşme sayısına göre en çok 3 hizmet seçilir.
  - Eş anlamlılar sözlüğü her katalog hizmeti için en az bir giriş içerir.
- **Server action** `matchBrief(...)`: girişi Zod ile doğrular, sonucu döner,
  hiçbir şey saklamaz. Model maliyeti olmadığı için ayrı bir deneme sınırı
  yok. Sorgu, zaten herkese açık olan dizin sorgularıyla aynı yükü taşır.
- **Teklif formunu doldurma:** `src/app/freelancerlar/request-form.tsx`, mount
  anında `sessionStorage` anahtarı `lx:brief` varsa başlık ve açıklamayı doldurur.
  Talep gönderilince anahtar silinir.
- **Testler:**
  - katalog dışı hizmetlerin süzülmesi;
  - yedek eşleşme;
  - RPC sıralaması (benzer referansı olan Pro olmayan profil, Pro'nun önünde);
  - sonuç döndürmeyen brief.

## Dürüstlük ve gizlilik

- Metin alanının altında tek satır açıklama olur: "Yazdığın metin yalnızca
  arama için kullanılır, saklanmaz." Metin hiçbir dış servise gitmez.
- Brief, müşteri teklif gönderene kadar sunucuda tutulmaz.
- Boş sonuçta dürüst bir mesaj gösterilir: "Bu iş için henüz benzer referansı
  olan profil yok." Altında hizmet sayfasına bağlantı ve "Kategoriden seç"
  seçeneği yer alır. Uydurma doldurma kartı gösterilmez.

## Metinler (TR, EN aynası yazılacak)

- Sekme: "Projeni anlat" · "Kategoriden seç"
- Alan etiketi: "Ne yaptırmak istiyorsun?"
- Düğme: "Uyan freelancer'ları göster"
- Sonuç başlığı: "Brief'ine uyan freelancer'lar"
- Kart satırı: "Benzer iş: {referans}"
- Hero başlığı (önceki konumlandırma önerisiyle birlikte): "Freelancer'ı yaptığı işten seç."

## Ölçüm

Vercel Analytics'te iki özel olay tutulur:

- `brief_submitted`: hizmet sayısı ve yedek yol kullanılıp kullanılmadığı;
- `request_sent_from_brief`: teklif formu brief ile doldurulmuşken gönderilen talep.

Bunların oranı başarı ölçütüdür. Brief metni olaya eklenmez.

## Kararlar

1. Çözümleme API anahtarsız: sözlük ve Postgres tam metin araması (2026-12-14).
   Sözlüğün kaçırdığı hizmetleri müşteri çiplerle ekleyebilir. Ölçümde
   `source: "none"` oranı yüksek çıkarsa sözlük genişletilir.
2. Hero'da varsayılan sekme "Projeni anlat".
