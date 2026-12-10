# Lancerix SEO + GEO Büyüme Planı

_2026-12-10. Hedef: "freelancer" kelimesini hiç yazmayan ama bir işi dışarıya
yaptırmak isteyen kişi ("logo yaptırmak", "web sitesi yaptırma", "video
kurgucu arıyorum") Google'da ve ChatGPT/Perplexity/Gemini cevaplarında
Lancerix'e gelsin._

---

## 1. Kodda yapılanlar (bu commit)

| Ne | Nerede | Neden |
|---|---|---|
| 40 hizmet sayfası (`/hizmetler/<slug>`) | `src/lib/marketing/service-pages.ts` | Her katalog hizmeti için ayrı, "X yaptır" diye başlayan sayfa. Her birinde benzersiz giriş, teslim edilenler, brief listesi, fiyatı etkileyen etkenler, SSS, "şöyle de aranıyor" eş anlamlılar ve o hizmeti veren canlı freelancer listesi. |
| Hizmetler hub'ı (`/hizmetler`) | `src/app/hizmetler/page.tsx` | Kategorilere göre tüm hizmetler, iç link merkezi. |
| Blog (`/blog`, 8 yazı) | `src/lib/marketing/blog-posts.ts` | Bilgi arayan trafiği ("logo yaptırmak ne kadar tutar", "brief nasıl yazılır") yakalar, hizmet sayfalarına iç link verir. Her yazı "Kısa cevap" ile başlar (AI cevap motorlarının alıntılayacağı paragraf). |
| Schema (JSON-LD) | `src/lib/marketing/json-ld.ts` | Hizmet: `Service` + `BreadcrumbList` + `ItemList`; blog: `BlogPosting` + `BreadcrumbList`; profil: `ProfilePage` + `Person` (+ `sameAs` gerçek sosyal linklerden). |
| Canonical | profil, dizin, hizmet, blog | Dizinin filtreli URL'leri (`?hizmet=`, `?sayfa=`) artık `noindex, follow`: o aramaları hizmet sayfası karşılıyor. |
| `llms.txt` baştan yazıldı | `src/app/llms.txt/route.ts` | Eski dosya emekli doğrulama ürününü anlatıyordu. Artık pazaryerini, tüm hizmetleri ve rehberleri listeliyor. |
| Sitemap | `src/app/sitemap.ts` | Hizmet ve blog URL'leri eklendi; blog `lastmod` gerçek güncelleme tarihi. |
| Menü + footer | `src/app/profile/layout.tsx`, `site-footer.tsx` | Freelancer Bul / Hizmetler / Blog her sayfada; profil sayfalarına footer eklendi. |
| Ana sayfa başlığı | `home.ts` | "Lancerix - Freelancer pazar yeri" → "Freelancer Bul, İşini Yaptır \| Logo, Web Sitesi, Video". |
| Test | `src/lib/marketing/marketing-pages.test.ts` | Her katalog hizmetinin sayfası var, slug/H1/giriş benzersiz, blog linkleri kırık değil, metinlerde uydurma fiyat yok. |

Yeni hizmet eklemek: `SERVICE_CATALOG`'a ekle → test kırılır → `SERVICE_PAGES`'e
içeriğini yaz. Yeni yazı: `BLOG_POSTS`'a ekle; sitemap, llms.txt ve iç linkler
kendiliğinden güncellenir.

---

## 2. İlk 48 saat (senin yapman gerekenler, ~1 saat)

1. **Deploy** (`vercel deploy --prod`).
2. **Google Search Console** (doğrulama dosyası zaten `public/` altında):
   - Site haritaları → `https://<domain>/sitemap.xml` gönder.
   - URL denetimi → şu 10 sayfa için "Dizine eklenmesini iste":
     `/hizmetler`, `/hizmetler/logo-tasarimi`, `/hizmetler/web-sitesi-yaptirma`,
     `/hizmetler/e-ticaret-sitesi-kurulumu`, `/hizmetler/video-kurgu`,
     `/hizmetler/sosyal-medya-yonetimi`, `/hizmetler/mobil-uygulama-gelistirme`,
     `/blog`, `/blog/logo-yaptirmak-ne-kadar-tutar`, `/blog/freelancer-nasil-bulunur`.
3. **Bing Webmaster Tools**: GSC'den içe aktar, sitemap gönder. ChatGPT arama
   ve Copilot Bing dizinini kullanıyor; GEO için Google kadar önemli.
4. **Yandex Webmaster**: Türkiye'de hâlâ kullanıcısı var, 10 dakikalık iş.
5. **Footer'daki sosyal ikonlar `href="#"`**: LinkedIn şirket sayfası ve bir
   Instagram/X hesabı aç, linkleri gerçek adreslere çevir. Sonra
   `organizationJsonLd`'ye `sameAs` eklenebilir (şu an kasıtlı olarak yok,
   uydurma hesap göstermemek için). Bu, AI motorlarının "Lancerix" varlığını
   tanıması için en ucuz adım.

---

## 3. En kritik risk: boş hizmet sayfaları

Hizmet sayfası, o hizmeti veren freelancer yoksa "yeni profiller yayına
giriyor" kutusu gösteriyor. Metin benzersiz olduğu için ince içerik cezası
beklemem, ama **sayfayı sıralamada tutacak şey canlı profiller**. CLAUDE.md'deki
"ilk 20 profili doldurma" işi artık SEO'nun da ön koşulu. Öncelik sırası
(arama hacmi en yüksek olanlar): logo tasarımı, web sitesi, e-ticaret,
sosyal medya yönetimi, video kurgu, mobil uygulama, reklam yönetimi, SEO.

**Nasıl anlarız başarısız oldu?** GSC'de hizmet sayfaları 4-6 hafta sonra
"Tarandı, şu anda dizine eklenmedi" durumunda kalıyorsa sebep büyük ihtimalle
boş listelerdir; o sayfalara profil gelene kadar sayfa başı 150-200 kelime
daha özgün içerik (örnek brief, örnek teklif) eklenmeli.

---

## 4. Backlink planı (beyaz şapka, maliyet sırasıyla)

Hiçbiri link satın almak, PBN ya da toplu dizin kaydı değil. Bunlar yeni bir
alan adını Google'da kalıcı olarak gömer.

### A. Bu hafta: kayıt / listeleme (ücretsiz, ~3 saat)
| Kaynak | Ne yapılır |
|---|---|
| Product Hunt | "Türkiye'nin komisyonsuz freelancer pazaryeri" lansmanı; bir salı-çarşamba günü. |
| BetaList, Indie Hackers | Ürün sayfası + kurucu hikâyesi ("neden komisyon almıyoruz"). |
| Crunchbase | Şirket profili (entity sinyali; AI motorları sık okur). |
| startups.watch | Türk girişim veritabanı profili. |
| AlternativeTo, SaaSHub | Mevcut freelancer pazaryerlerine "alternatif" olarak listele (özellik farkını dürüst yaz: ilan yok, teklif yarışı yok, komisyon yok). |
| LinkedIn şirket sayfası | Profil + her blog yazısını paylaş. |

### B. Bu ay: Türk teknoloji basını (ücretsiz, zaman ister)
- **Webrazzi** ve **Egirisim**: girişim haber bülteni / "yeni girişim" başvurusu.
  Haber açısı: "Komisyon almayan, ilan yerine referans projeyle çalışan
  freelancer pazaryeri." Rakam uydurma; açı model farkı.
- Tasarım/yazılım topluluk blogları ve bültenleri: misafir yazı teklif et.
  Elinde hazır yazılar var: "Freelancer ile sözleşmede olması gereken 8 madde",
  "İyi brief nasıl yazılır" bunların kısaltılmış/özgün versiyonları iyi misafir
  yazı olur (kopya yayımlama; farklı metin yaz, kaynak olarak Lancerix'e link).

### C. Sürekli: kendi kendini büyüten linkler
- **Freelancer'ların kendi profil linkleri**: her freelancer profilini
  Instagram biyografisine, LinkedIn'e, kendi sitesine koyduğunda Lancerix'e
  marka sinyali ve (kişisel sitelerden) gerçek backlink gelir. Freelancer
  onboarding'inde "profil linkini paylaş" adımı bunu büyütür.
- **Bağlantı çekecek varlık**: "Freelancer brief şablonu" (indirilebilir
  Google Docs/Notion) ve "Freelancer sözleşme kontrol listesi". Bunlar
  topluluklarda kendiliğinden paylaşılan türden içerik.
- **Üniversite kariyer merkezleri ve bootcamp toplulukları** (tasarım,
  yazılım): "mezunlar için ücretsiz profil" duyurusu; .edu.tr linki değerlidir.
- **Podcast/YouTube**: girişimcilik ve freelancing kanallarında kurucu konuk
  olarak.

### D. Yapma
- Ekşi Sözlük / Reddit / forumlarda sahte hesapla tavsiye: tespit edilir,
  marka zarar görür, AI motorları da bu kaynakları okuyor.
- "1. sıra garantisi" satan SEO paketleri, link çiftlikleri.

---

## 5. GEO (ChatGPT, Perplexity, Gemini, Google AI Overviews)

Yapılanlar: AI tarayıcıları engellenmiyor (`robots.ts`), `llms.txt` güncel,
her blog yazısı "Kısa cevap" paragrafıyla başlıyor, hizmet sayfalarında net
olgusal cümleler var ("Ödeme Lancerix üzerinden geçmez, komisyon yok").

Senin tarafında:
1. **Varlık tutarlılığı**: her yerde aynı tek cümlelik tanım kullan:
   _"Lancerix, freelancer'ların referans projeleriyle listelendiği, müşterinin
   doğrudan seçip teklif istediği, komisyonsuz bir freelancer pazaryeridir."_
   (LinkedIn, Crunchbase, Product Hunt, basın bülteni.) AI motorları bir
   markayı birden fazla bağımsız kaynakta aynı şekilde tanımlandığında alıntılar.
2. **Üçüncü taraf bahsedilme**: AI cevapları kendi sitenden çok başkalarının
   seni anlatmasına dayanır. Bölüm 4-A/B'deki listelemeler aynı zamanda GEO işidir.
3. **Aylık kontrol**: ChatGPT ve Perplexity'ye "Türkiye'de logo yaptırmak
   için nereye bakmalıyım?", "komisyonsuz freelancer sitesi" sor; Lancerix
   geçiyor mu not al. İlk 2-3 ay geçmemesi normal.

---

## 6. İçerik takvimi (sonraki 12 yazı, haftada 1)

Her biri bir hizmet sayfasına link vermeli. Uydurma fiyat/istatistik yok.

| # | Başlık (hedef arama) | Link vereceği hizmet |
|---|---|---|
| 1 | Mobil Uygulama Yaptırmak: İlk Sürüm İçin Kapsam Nasıl Belirlenir | mobil-uygulama-gelistirme |
| 2 | Sosyal Medya Yönetimi Hizmeti Alırken Sorulacak 10 Soru | sosyal-medya-yonetimi |
| 3 | Video Kurgucuya Ne Gönderilir? Ham Görüntüden Teslime | video-kurgu |
| 4 | Kurumsal Kimlik Nedir, Neleri Kapsar? | kurumsal-kimlik-tasarimi |
| 5 | Google Ads mı Instagram Reklamı mı? Küçük İşletme İçin | reklam-yonetimi |
| 6 | WordPress mi Hazır Site Altyapısı mı? | cms-kurulumu |
| 7 | Revizyon Hakkı Nedir, Kaç Tane Olmalı? | logo-tasarimi, ui-tasarimi |
| 8 | Seslendirme Yaptırırken Kullanım Hakkı Neden Önemli | seslendirme-dublaj |
| 9 | Freelancer Teklifi Nasıl Karşılaştırılır (şablonlu) | tümü |
| 10 | Yapay Zeka Chatbot'u Siteme Nasıl Eklerim? | yapay-zeka-entegrasyonu |
| 11 | Freelancer Olarak Fiyatlandırma: Saatlik mi Proje Bazlı mı? | (freelancer tarafı, kayıt) |
| 12 | Freelancer Profil Başlığı Örnekleri (meslek meslek) | (freelancer tarafı, kayıt) |

Yazı eklemek için `BLOG_POSTS`'a bir nesne eklemek yeterli.

---

## 7. Ölçüm (re-audit gerektirmeyen öncü göstergeler)

| Gösterge | Nerede | 30 gün | 90 gün |
|---|---|---|---|
| Dizine eklenen hizmet/blog sayfası | GSC → Sayfalar | 25+ / 50 | 45+ / 50 |
| Gösterim alan sorgu sayısı | GSC → Performans | ilk "yaptır" sorguları | yüzlerce uzun kuyruk sorgu |
| `/hizmetler/*` → teklif talebi | `project_requests` tablosu | ilk talep | haftalık düzenli |
| Bing'den / AI'dan gelen trafik | Vercel Analytics referrer | — | chatgpt.com, perplexity.ai görünmeye başlar |

Yeni alan adında organik trafik tipik olarak 2-4 ayda belirmeye başlar; bu
plan bu süreyi kısaltmaz, ama gelen trafiğin doğru sayfaya inmesini sağlar.
