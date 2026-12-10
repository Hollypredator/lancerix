import { serviceCategory } from "@/lib/validations/services";

/**
 * One public landing page per SERVICE_CATALOG item (/hizmetler/<slug>).
 *
 * These pages exist for the searcher who never types "freelancer": someone
 * googling "logo yaptırmak", "web sitesi yaptırma" or "video kurgucu arıyorum"
 * should land on the page for exactly that job, see who on Lancerix does it,
 * and ask one of them for a quote. So the H1 and title lead with the job and
 * the verb people search with, `keywords` lists the other ways the same need
 * is phrased (shown on the page, not stuffed into a meta tag), and the copy is
 * written per service so no two pages are the same template with a word
 * swapped.
 *
 * Honesty rules (same as the rest of the product): no invented prices, no
 * invented freelancer counts, no delivery-time promises. Price is decided by
 * the quote exchange, so the pages explain what moves the price instead.
 */
export type ServicePage = {
  slug: string;
  /** SERVICE_CATALOG value; the directory filter this page shows. */
  service: string;
  /** Short name: "Logo Tasarımı". */
  name: string;
  /** Page H1, phrased the way people search: "Logo Tasarımı Yaptır". */
  h1: string;
  /** The person who does it: "logo tasarımcısı". */
  pro: string;
  /** Other phrasings of the same need, shown on the page. */
  keywords: string[];
  intro: string;
  deliverables: string[];
  brief: string[];
  priceFactors: string[];
  faqs: { q: string; a: string }[];
};

export const SERVICE_PAGES: ServicePage[] = [
  // ─── Yazılım ────────────────────────────────────────────────
  {
    slug: "web-sitesi-yaptirma",
    service: "web_sitesi_kurulumu",
    name: "Web Sitesi Yaptırma",
    h1: "Web Sitesi Yaptır",
    pro: "web geliştirici",
    keywords: ["web sitesi yaptırmak", "site yaptırmak istiyorum", "kurumsal web sitesi yaptırma", "web sitesi kurdurmak", "web tasarımcı arıyorum"],
    intro:
      "Kurumsal bir tanıtım sitesi, kişisel portfolyo ya da kampanya sayfası: işin kapsamını yazıp referans projelerini beğendiğin bir web geliştiriciden doğrudan teklif alırsın. Fiyat ve teslim tarihi pazarlıkla değil, yazılı teklifle netleşir.",
    deliverables: ["Mobil uyumlu sayfa tasarımı ve kodlama", "İletişim formu, harita, sosyal medya bağlantıları", "Temel SEO ayarları (başlıklar, site haritası, hız)", "Alan adı ve hosting bağlantısı, yayına alma"],
    brief: ["Kaç sayfa olacak ve her sayfada ne anlatılacak", "Beğendiğin 2-3 örnek site ve neyini beğendiğin", "Metin ve görselleri sen mi vereceksin, o mu hazırlayacak", "Siteyi sonra kendin güncelleyecek misin (yönetim paneli ihtiyacı)"],
    priceFactors: ["Sayfa sayısı ve özel tasarım mı hazır tema mı olduğu", "Yönetim paneli, çoklu dil, randevu gibi ek özellikler", "Metin ve görsel üretiminin işe dahil olup olmadığı"],
    faqs: [
      { q: "Hazır tema ile özel tasarım arasındaki fark ne?", a: "Hazır tema daha hızlı ve uygun maliyetlidir, ama başka sitelere benzer. Özel tasarım markana göre sıfırdan çizilir; teklif isterken hangisini istediğini yazarsan fiyatlar karşılaştırılabilir olur." },
      { q: "Site teslim edildikten sonra bakımı kim yapacak?", a: "Bunu baştan sözleşmeye yaz. Lancerix sözleşmesinde revizyon hakkı ve teslim tarihi tanımlanır; sürekli bakım istiyorsan ayrıca bakım ve teknik destek hizmeti veren bir freelancer'dan teklif alabilirsin." },
    ],
  },
  {
    slug: "e-ticaret-sitesi-kurulumu",
    service: "e_ticaret_kurulumu",
    name: "E-ticaret Sitesi Kurulumu",
    h1: "E-ticaret Sitesi Kurdur",
    pro: "e-ticaret geliştiricisi",
    keywords: ["e-ticaret sitesi yaptırmak", "online mağaza kurmak", "shopify mağaza kurulumu", "woocommerce kurulumu", "internetten satış sitesi açmak"],
    intro:
      "Ürünlerini internetten satmak için mağaza kurulumunu bilen birine ihtiyacın var: ödeme altyapısı, kargo entegrasyonu, ürün yükleme. Referans mağazalarına bakarak bir geliştirici seç, ihtiyacını yaz, teklifini al.",
    deliverables: ["Mağaza kurulumu (Shopify, WooCommerce, ikas, ideasoft vb.)", "Sanal POS / ödeme sağlayıcı bağlantısı", "Kargo, fatura ve stok ayarları", "Ürün, kategori ve varyant yükleme"],
    brief: ["Hangi altyapıyı düşündüğün ya da açık olup olmadığın", "Yaklaşık ürün sayısı ve varyant (beden, renk) yapısı", "Kullanmak istediğin ödeme ve kargo firmaları", "Pazaryeri (Trendyol, Hepsiburada) entegrasyonu gerekip gerekmediği"],
    priceFactors: ["Altyapı seçimi ve tema özelleştirme miktarı", "Ürün yükleme işinin kimde olduğu", "Pazaryeri, ERP veya muhasebe entegrasyonları"],
    faqs: [
      { q: "Hangi e-ticaret altyapısını seçmeliyim?", a: "Ürün sayın, bütçen ve teknik bilgine göre değişir. Teklif isterken altyapıyı freelancer'a da sorabilirsin; referans projelerinde hangi altyapılarla çalıştığı görünür." },
      { q: "Ödeme Lancerix üzerinden mi yapılıyor?", a: "Hayır. Lancerix sözleşmeyi hazırlar; ödemeyi freelancer ile aranızda, sözleşmede yazan koşullarla yaparsınız. Lancerix komisyon almaz." },
    ],
  },
  {
    slug: "mobil-uygulama-gelistirme",
    service: "mobil_uygulama",
    name: "Mobil Uygulama Geliştirme",
    h1: "Mobil Uygulama Yaptır",
    pro: "mobil uygulama geliştiricisi",
    keywords: ["mobil uygulama yaptırmak", "uygulama yaptırmak istiyorum", "ios android uygulama geliştirme", "flutter geliştirici", "react native geliştirici"],
    intro:
      "Bir fikri iOS ve Android'de çalışan bir uygulamaya çevirmek için mağazaya yayınlanmış işleri olan bir geliştirici seç. İlk sürümün kapsamını net yazarsan teklifler gerçekçi olur.",
    deliverables: ["iOS ve Android uygulaması (native veya Flutter/React Native)", "Kullanıcı girişi, bildirimler, ödeme gibi temel modüller", "Sunucu tarafı / API bağlantısı", "App Store ve Google Play yayın süreci"],
    brief: ["Uygulamanın tek cümlelik amacı ve hedef kullanıcısı", "İlk sürümde mutlaka olması gereken 3-5 özellik", "Tasarım hazır mı (Figma vb.) yoksa tasarım da isteniyor mu", "Mevcut bir web sitesi ya da sunucu var mı"],
    priceFactors: ["Özellik sayısı ve sunucu tarafının karmaşıklığı", "Tek platform mu, iki platform mu", "Tasarımın işe dahil olup olmadığı"],
    faqs: [
      { q: "İlk sürüm için ne kadar özellik koymalıyım?", a: "En az özellikle yayına çıkıp kullanıcıdan geri bildirim almak, her şeyi tek seferde yaptırmaktan genelde daha ucuz ve hızlıdır. Brief'inde 'olmazsa olmaz' ile 'sonra eklenebilir' özellikleri ayır." },
      { q: "Kaynak kod kime ait olacak?", a: "Bunu sözleşmeye açıkça yaz. Teklif aşamasında kaynak kodun ve mağaza hesaplarının sana teslim edileceğini kapsamın parçası olarak belirt." },
    ],
  },
  {
    slug: "frontend-gelistirme",
    service: "frontend_gelistirme",
    name: "Frontend Geliştirme",
    h1: "Frontend Geliştirici Bul",
    pro: "frontend geliştirici",
    keywords: ["react geliştirici", "figma tasarımı koda dökme", "next.js geliştirici", "arayüz kodlama", "html css kodlama yaptırma"],
    intro:
      "Hazır bir tasarımı çalışan, hızlı ve mobil uyumlu bir arayüze çevirecek birini arıyorsan referans projelerindeki canlı sitelere bakarak seç. React, Next.js, Vue gibi teknolojileri profilinden görebilirsin.",
    deliverables: ["Figma/Adobe XD tasarımının birebir kodlanması", "Mobil uyumlu, erişilebilir bileşenler", "API'ye bağlanan dinamik ekranlar", "Performans ve Core Web Vitals iyileştirmeleri"],
    brief: ["Tasarım dosyasının linki ve kaç ekran olduğu", "Kullanılması gereken framework (varsa)", "Backend/API hazır mı", "Kodun hangi repoya teslim edileceği"],
    priceFactors: ["Ekran sayısı ve etkileşim (animasyon, form) yoğunluğu", "Backend entegrasyonu gerekip gerekmediği", "Test ve erişilebilirlik beklentisi"],
    faqs: [
      { q: "Tasarımım yok, sadece fikrim var. Frontend geliştirici yeterli mi?", a: "Genelde önce bir UI tasarımcısıyla ekranları çizdirmek daha verimlidir. Bazı freelancer'lar ikisini birden yapar; profilindeki hizmetlerde 'UI Tasarımı' olup olmadığına bak." },
      { q: "Mevcut projeme eklenti yaptırabilir miyim?", a: "Evet. Brief'te mevcut teknoloji yığınını ve repoya erişimi nasıl vereceğini yaz; teklif buna göre hazırlanır." },
    ],
  },
  {
    slug: "backend-gelistirme",
    service: "backend_gelistirme",
    name: "Backend Geliştirme",
    h1: "Backend Geliştirici Bul",
    pro: "backend geliştirici",
    keywords: ["backend yazılımcı arıyorum", "node.js geliştirici", "python django geliştirici", "php laravel geliştirici", "sunucu tarafı yazılım yaptırma"],
    intro:
      "Veritabanı, kullanıcı yönetimi, ödeme, entegrasyonlar: uygulamanın görünmeyen tarafını kuracak birini referanslarına bakarak seç ve işi yazılı bir kapsamla teklif olarak al.",
    deliverables: ["REST veya GraphQL API", "Veritabanı şeması ve sorgu optimizasyonu", "Kimlik doğrulama, yetkilendirme", "Üçüncü parti servis entegrasyonları (ödeme, SMS, e-posta)"],
    brief: ["Sistemin ne yaptığı ve kaç kullanıcı beklediğin", "Tercih ettiğin dil/çerçeve (varsa)", "Bağlanacak dış servisler", "Barındırma ortamı (AWS, Vercel, kendi sunucun)"],
    priceFactors: ["Entegrasyon sayısı ve veri modelinin karmaşıklığı", "Güvenlik ve ölçeklenme beklentisi", "Dokümantasyon ve test kapsamı"],
    faqs: [
      { q: "Backend ile fullstack geliştirici arasındaki fark ne?", a: "Backend geliştirici sunucu tarafına odaklanır; fullstack hem arayüzü hem sunucuyu yapar. İş küçükse tek bir fullstack geliştirici, büyükse ayrı uzmanlar daha mantıklı olabilir." },
      { q: "Mevcut kodumu inceletebilir miyim?", a: "Evet, teklif isterken kod incelemesi ve iyileştirme önerisi istediğini yazabilirsin." },
    ],
  },
  {
    slug: "fullstack-gelistirme",
    service: "fullstack_gelistirme",
    name: "Fullstack Geliştirme",
    h1: "Fullstack Geliştirici Bul",
    pro: "fullstack geliştirici",
    keywords: ["yazılımcı arıyorum", "yazılım yaptırmak", "web uygulaması yaptırma", "saas geliştirme", "mvp yaptırmak"],
    intro:
      "Bir web uygulamasını baştan sona tek kişiye yaptırmak istiyorsan arayüzü de sunucuyu da yazan fullstack geliştiricilere bak. Canlı referans projeleri, kişinin işi uçtan uca bitirip bitiremediğini en net gösteren şeydir.",
    deliverables: ["Arayüz + API + veritabanı içeren web uygulaması", "Kullanıcı hesabı, panel, ödeme gibi modüller", "Yayına alma ve alan adı bağlantısı", "Teslim sonrası dokümantasyon"],
    brief: ["Ürünün kime, hangi problemi çözdüğü", "İlk sürümde olması gereken ekranlar", "Benzer bir ürün örneği", "Teslimden sonra kodu kimin geliştireceği"],
    priceFactors: ["Ekran ve özellik sayısı", "Ödeme, bildirim, raporlama gibi modüller", "Tasarımın hazır olup olmadığı"],
    faqs: [
      { q: "MVP için tek bir fullstack geliştirici yeterli mi?", a: "Çoğu ilk sürüm için evet. Kapsamı net yazarsan ve teslim tarihini sözleşmeye koyarsan tek kişiyle ilerlemek iletişimi de kolaylaştırır." },
      { q: "İş büyürse aynı kişiyle devam edebilir miyim?", a: "Her yeni iş için aynı freelancer'dan yeni teklif isteyebilirsin; önceki sözleşmeler panelinde kalır." },
    ],
  },
  {
    slug: "cms-kurulumu",
    service: "cms_kurulumu",
    name: "CMS Kurulumu",
    h1: "WordPress / CMS Kurulumu Yaptır",
    pro: "CMS uzmanı",
    keywords: ["wordpress site kurulumu", "wordpress uzmanı", "webflow geliştirici", "içerik yönetim sistemi kurulumu", "blog sitesi kurdurmak"],
    intro:
      "Siteni kendin güncellemek istiyorsan WordPress, Webflow ya da headless bir CMS kurulumu yaptır. Referans projelerinde yönetim panelini gösteren freelancer'lar sana teslimden sonra nasıl kullanacağını da anlatabilir.",
    deliverables: ["CMS kurulumu ve tema/şablon ayarı", "Sayfa, blog ve kategori yapısı", "Eklenti, form ve SEO ayarları", "Kullanım eğitimi veya kısa video"],
    brief: ["Hangi CMS'i istediğin ya da önerilmesini isteyip istemediğin", "Mevcut içeriğin taşınıp taşınmayacağı", "Kaç kişinin panele erişeceği", "Blog, ürün, etkinlik gibi içerik türleri"],
    priceFactors: ["İçerik taşıma miktarı", "Özel şablon/alan geliştirme ihtiyacı", "Eklenti lisansları"],
    faqs: [
      { q: "Mevcut sitemi WordPress'e taşıyabilir miyim?", a: "Evet. Brief'te mevcut sitenin adresini ve kaç sayfa/yazı olduğunu yaz, taşıma işi teklife dahil edilir." },
      { q: "Eklenti lisanslarını kim öder?", a: "Genelde müşteri. Teklif aşamasında lisans gerektiren eklentilerin listesini isteyebilirsin." },
    ],
  },
  {
    slug: "api-gelistirme",
    service: "api_gelistirme",
    name: "API Geliştirme",
    h1: "API Geliştirme ve Entegrasyon Yaptır",
    pro: "API geliştiricisi",
    keywords: ["api entegrasyonu yaptırmak", "pazaryeri entegrasyonu", "rest api geliştirme", "sistem entegrasyonu", "webhook kurulumu"],
    intro:
      "İki sistemi birbirine konuşturmak (muhasebe ile e-ticaret, CRM ile form, pazaryeri ile stok) ya da kendi API'ni yazdırmak için entegrasyon referansları olan birini seç.",
    deliverables: ["REST/GraphQL API tasarımı ve geliştirmesi", "Üçüncü parti API entegrasyonları", "Webhook ve zamanlanmış senkronizasyon işleri", "API dokümantasyonu"],
    brief: ["Hangi sistemlerin birbirine bağlanacağı", "Elinde API dokümanı ve erişim anahtarı olup olmadığı", "Verinin ne sıklıkla senkronize olacağı", "Hata durumunda ne olması gerektiği"],
    priceFactors: ["Entegre edilecek sistem sayısı", "Dış API'nin dokümantasyon kalitesi", "Hata yönetimi ve izleme beklentisi"],
    faqs: [
      { q: "API anahtarlarımı paylaşmam güvenli mi?", a: "Mümkünse yalnızca test ortamı anahtarı ver ve iş bitince anahtarları yenile. Erişim yetkilerini sözleşmede tanımla." },
      { q: "Entegrasyon bozulursa ne olacak?", a: "Teslim sonrası destek süresini teklif aşamasında konuş ve sözleşmeye revizyon hakkı olarak ekle." },
    ],
  },
  {
    slug: "veritabani-kurulumu",
    service: "veritabani",
    name: "Veritabanı Kurulumu",
    h1: "Veritabanı Kurulumu ve Optimizasyonu Yaptır",
    pro: "veritabanı uzmanı",
    keywords: ["veritabanı tasarımı", "sql uzmanı", "postgresql danışmanlığı", "veritabanı optimizasyonu", "yavaş sorgu çözümü"],
    intro:
      "Yeni bir sistemin veri modelini kurmak ya da yavaşlayan bir veritabanını hızlandırmak için deneyimli birini seç. Somut problemi (hangi sorgu, ne kadar yavaş) yazarsan teklif de somut olur.",
    deliverables: ["Veri modeli ve şema tasarımı", "İndeks ve sorgu optimizasyonu", "Yedekleme ve geri yükleme planı", "Veri taşıma (migration)"],
    brief: ["Kullandığın veritabanı ve sürümü", "Veri büyüklüğü ve kullanıcı sayısı", "Yaşadığın somut sorun", "Erişimi nasıl vereceğin"],
    priceFactors: ["Veri büyüklüğü", "Taşıma gerekip gerekmediği", "Kesintisiz çalışma (downtime) kısıtları"],
    faqs: [
      { q: "Canlı veritabanıma erişim vermem gerekir mi?", a: "Optimizasyon için çoğunlukla bir kopya veya salt okunur erişim yeterlidir. Bunu brief'te belirt." },
      { q: "Yedekleme işin parçası mı?", a: "Değilse ekle. Değişiklikten önce yedek alınmasını sözleşmenin kabul koşulu yapabilirsin." },
    ],
  },
  {
    slug: "sunucu-kurulumu",
    service: "server_kurulumu",
    name: "Sunucu Kurulumu",
    h1: "Sunucu Kurulumu Yaptır",
    pro: "sistem yöneticisi",
    keywords: ["vps kurulumu", "linux sunucu kurulumu", "devops freelancer", "docker kurulumu", "sunucu taşıma"],
    intro:
      "Uygulamanı yayına alacak, güvenli ve izlenebilir bir sunucu kurulumu için sistem yönetimi referansları olan birini seç. Hangi uygulamanın çalışacağını ve beklenen trafiği yazman yeter.",
    deliverables: ["VPS/bulut sunucu kurulumu ve sıkılaştırma", "Web sunucusu, SSL, güvenlik duvarı", "CI/CD ve otomatik yayın", "İzleme ve yedekleme"],
    brief: ["Çalışacak uygulama ve teknolojisi", "Sağlayıcı tercihin (AWS, Hetzner, DigitalOcean...)", "Beklenen trafik", "Mevcut bir sunucudan taşıma olup olmadığı"],
    priceFactors: ["Sunucu sayısı ve mimari", "Taşıma ve kesinti kısıtları", "Sürekli yönetim isteyip istemediğin"],
    faqs: [
      { q: "Sunucu kiralama ücretini kim öder?", a: "Sunucu hesabı senin adına açılır ve ücreti sen ödersin; freelancer kurulum işçiliğini teklif eder. Hesabın senin adına olması ileride bağımsız kalmanı sağlar." },
      { q: "Kurulumdan sonra yönetimini de yaptırabilir miyim?", a: "Evet, aylık bakım için ayrı bir teklif isteyebilirsin." },
    ],
  },
  {
    slug: "domain-hosting",
    service: "domain_hosting",
    name: "Domain ve Hosting",
    h1: "Domain ve Hosting Kurulumu Yaptır",
    pro: "hosting uzmanı",
    keywords: ["alan adı bağlama", "hosting taşıma", "kurumsal e-posta kurulumu", "dns ayarları", "ssl sertifikası kurulumu"],
    intro:
      "Alan adını siteye bağlamak, kurumsal e-postayı kurmak, hosting değiştirmek: küçük ama yanlış yapılınca siteyi ya da e-postayı kapatan işler. Bu işleri bilen birine yazılı kapsamla yaptır.",
    deliverables: ["Alan adı DNS ayarları ve yönlendirme", "Kurumsal e-posta (Google Workspace, Microsoft 365, Yandex)", "SSL kurulumu", "Hosting taşıma"],
    brief: ["Alan adının ve hostingin nerede kayıtlı olduğu", "Kurumsal e-posta isteyip istemediğin", "Taşıma varsa mevcut site ve e-posta hacmi", "Kesinti olmaması gereken saatler"],
    priceFactors: ["Taşınacak site/e-posta sayısı", "E-posta hesap sayısı", "Acil iş olup olmadığı"],
    faqs: [
      { q: "Panelin şifresini vermem gerekir mi?", a: "Mümkünse kendi şifreni paylaşma; sağlayıcının 'ek kullanıcı' veya 'DNS yetkisi' özelliğini kullan. İş bitince yetkiyi kaldır." },
      { q: "Taşıma sırasında e-postalarım kaybolur mu?", a: "Doğru planlanırsa hayır. Taşıma planını ve kesinti süresini teklifte yazılı isteyebilirsin." },
    ],
  },
  {
    slug: "yazilim-test-qa",
    service: "qa_test",
    name: "Yazılım Testi (QA)",
    h1: "Yazılım Testi (QA) Yaptır",
    pro: "QA test uzmanı",
    keywords: ["uygulama test ettirmek", "manuel test", "test otomasyonu", "web sitesi hata kontrolü", "qa freelancer"],
    intro:
      "Yayına çıkmadan önce uygulamanın gerçekten çalıştığını bağımsız birine kontrol ettirmek, kullanıcının bulacağı hataları senden önce bulur. Test senaryoları ve raporlama örnekleri olan bir uzman seç.",
    deliverables: ["Test senaryoları ve test planı", "Manuel fonksiyonel test ve hata raporu", "Otomasyon testleri (Playwright, Cypress vb.)", "Farklı cihaz ve tarayıcılarda kontrol"],
    brief: ["Test edilecek uygulama ve ortam adresi", "Kritik kullanıcı akışları (kayıt, ödeme...)", "Hangi cihaz/tarayıcıların önemli olduğu", "Hataların hangi araçla raporlanacağı (Jira, Trello...)"],
    priceFactors: ["Uygulamanın büyüklüğü ve akış sayısı", "Manuel mi otomasyon mu", "Tekrarlanan (regresyon) test ihtiyacı"],
    faqs: [
      { q: "Otomasyon testi her proje için gerekli mi?", a: "Hayır. Sık güncellenen ürünlerde değerlidir; tek seferlik bir site için manuel test çoğunlukla yeterlidir." },
      { q: "Hata raporu neleri içermeli?", a: "Adımlar, beklenen sonuç, gerçekleşen sonuç, ekran görüntüsü ve ortam bilgisi. Teklif isterken örnek bir rapor isteyebilirsin." },
    ],
  },
  {
    slug: "web-sitesi-bakim-teknik-destek",
    service: "bakim_teknik_destek",
    name: "Web Sitesi Bakım ve Teknik Destek",
    h1: "Web Sitesi Bakım ve Teknik Destek Hizmeti Al",
    pro: "teknik destek uzmanı",
    keywords: ["wordpress bakım hizmeti", "site güncelleme yaptırma", "site hatası düzeltme", "hacklenen site temizleme", "aylık site bakımı"],
    intro:
      "Siten çalışıyor ama güncellemeleri, yedekleri, küçük düzeltmeleri yapacak biri yok mu? Bakım işini düzenli üstlenecek bir freelancer seç ve neyin dahil olduğunu sözleşmeye yaz.",
    deliverables: ["Eklenti, tema ve çekirdek güncellemeleri", "Düzenli yedekleme ve geri yükleme testi", "Küçük içerik ve tasarım düzeltmeleri", "Hız ve güvenlik kontrolleri"],
    brief: ["Sitenin adresi ve altyapısı", "Aylık beklenen iş miktarı", "Acil durumda ne kadar hızlı yanıt beklediğin", "Mevcut sorunlar (varsa)"],
    priceFactors: ["Sitenin büyüklüğü ve eklenti sayısı", "Yanıt süresi beklentisi", "Aylık dahil iş saati"],
    faqs: [
      { q: "Sitem hacklendi, hemen yardım alabilir miyim?", a: "Teklif talebinde durumun acil olduğunu ve belirtileri yaz. Yanıt süresi freelancer'a göre değişir; acil işi kabul edip etmediği teklifinde görünür." },
      { q: "Bakım işi her ay yeniden mi sözleşmeye bağlanır?", a: "Lancerix sözleşmesi tek bir iş ve teslim tarihi tanımlar. Düzenli bakım için dönemlik iş tanımı yapıp her dönem için sözleşme hazırlayabilirsiniz." },
    ],
  },
  {
    slug: "yapay-zeka-entegrasyonu",
    service: "yapay_zeka_entegrasyonu",
    name: "Yapay Zeka Entegrasyonu",
    h1: "Yapay Zeka (ChatGPT, Claude) Entegrasyonu Yaptır",
    pro: "yapay zeka geliştiricisi",
    keywords: ["chatgpt entegrasyonu", "yapay zeka chatbot yaptırmak", "openai api entegrasyonu", "ai otomasyon", "müşteri hizmetleri botu"],
    intro:
      "Sitene sohbet botu eklemek, belgelerinden soru-cevap sistemi kurmak ya da tekrar eden işleri yapay zekayla otomatikleştirmek için bu alanda çalışan örnekleri olan birini seç.",
    deliverables: ["Chatbot veya asistan entegrasyonu", "Kendi belgelerin üzerinden soru-cevap (RAG)", "İş akışı otomasyonları (e-posta, form, CRM)", "Maliyet ve güvenlik ayarları"],
    brief: ["Yapay zekanın hangi işi yapmasını istediğin", "Kullanılacak veri (belgeler, ürün kataloğu, SSS)", "Nerede çalışacağı (site, WhatsApp, panel)", "Aylık yaklaşık kullanım hacmi"],
    priceFactors: ["Veri hazırlama ve entegrasyon miktarı", "Kullanılan model ve API maliyetleri", "Arayüz ihtiyacı"],
    faqs: [
      { q: "API kullanım ücretlerini kim öder?", a: "Model sağlayıcısının ücretleri genelde müşterinin hesabından ödenir. Hesabın senin adına açılması ileride bağımsız kalmanı sağlar." },
      { q: "Müşteri verilerim güvende mi?", a: "Hangi verinin modele gönderileceğini baştan konuş ve kişisel verileri (KVKK) içeren akışları açıkça sözleşmeye yaz." },
    ],
  },

  // ─── Tasarım ────────────────────────────────────────────────
  {
    slug: "logo-tasarimi",
    service: "logo_tasarim",
    name: "Logo Tasarımı",
    h1: "Logo Tasarımı Yaptır",
    pro: "logo tasarımcısı",
    keywords: ["logo yaptırmak", "logo tasarlatmak", "logo yaptırma fiyatları", "firma logosu yaptırmak", "logo tasarımcısı arıyorum"],
    intro:
      "Bir logo yıllarca kullanılacak; o yüzden fiyattan önce tasarımcının daha önce ne yaptığına bak. Referans projelerinden tarzı sana uyan bir tasarımcı seç, markanı anlat, teklifini al.",
    deliverables: ["Birden fazla logo konsepti ve seçilen konseptin geliştirilmesi", "Renkli, tek renk ve negatif versiyonlar", "Vektör (AI, SVG, PDF) ve PNG dosyalar", "Kısa kullanım kılavuzu (renk kodları, yazı tipi)"],
    brief: ["Markanın adı, ne iş yaptığı ve kime hitap ettiği", "Beğendiğin ve beğenmediğin logo örnekleri", "Kullanmak istediğin ya da kaçındığın renkler", "Logonun nerede kullanılacağı (tabela, sosyal medya, ambalaj)"],
    priceFactors: ["Konsept ve revizyon sayısı", "Kurumsal kimlik setinin işe dahil olup olmadığı", "Tasarımcının deneyimi ve referansları"],
    faqs: [
      { q: "Logo için kaç revizyon hakkım olmalı?", a: "Lancerix sözleşmesinde revizyon hakkı sayı olarak yazılır (0-10). Çoğu logo işi için 2-3 revizyon makul bir başlangıçtır; teklifte net sayıyı görürsün." },
      { q: "Logonun telif hakkı kime ait olur?", a: "Teslimden sonra kullanım haklarının sana devredileceğini ve kaynak dosyaların teslim edileceğini sözleşmede açıkça yaz." },
    ],
  },
  {
    slug: "kurumsal-kimlik-tasarimi",
    service: "kurumsal_kimlik",
    name: "Kurumsal Kimlik Tasarımı",
    h1: "Kurumsal Kimlik Tasarımı Yaptır",
    pro: "marka tasarımcısı",
    keywords: ["kurumsal kimlik yaptırmak", "kartvizit tasarımı", "marka kimliği tasarımı", "antetli kağıt tasarımı", "brand book hazırlatmak"],
    intro:
      "Logo, renkler, yazı tipleri, kartvizit, sunum şablonu: markanın her yerde aynı görünmesini sağlayan sistem. Tam kimlik setleri teslim etmiş bir tasarımcıyı referanslarından seç.",
    deliverables: ["Logo ve varyasyonları", "Renk paleti ve tipografi sistemi", "Kartvizit, antetli kağıt, e-posta imzası", "Marka kılavuzu (brand book)"],
    brief: ["Markanın kişiliği (ciddi, samimi, lüks...)", "Mevcut logo kalacak mı yenilenecek mi", "İhtiyaç duyduğun basılı ve dijital materyaller", "Rakiplerin ve onlardan nasıl ayrışmak istediğin"],
    priceFactors: ["Teslim edilecek materyal sayısı", "Logonun sıfırdan mı tasarlanacağı", "Marka kılavuzunun kapsamı"],
    faqs: [
      { q: "Sadece logo mu, tam kimlik mi yaptırmalıyım?", a: "Yeni başlıyorsan logo ve temel renk/yazı seti çoğu zaman yeterlidir. Basılı materyaller ve kılavuz büyüdükçe eklenebilir." },
      { q: "Baskı dosyalarını da alacak mıyım?", a: "Baskıya hazır dosyaların (CMYK, taşma payı) teslim edileceğini kapsamın parçası olarak yaz." },
    ],
  },
  {
    slug: "ui-tasarimi",
    service: "ui_tasarim",
    name: "UI Tasarımı",
    h1: "Uygulama ve Web Arayüz (UI) Tasarımı Yaptır",
    pro: "UI tasarımcısı",
    keywords: ["figma tasarımcı", "uygulama tasarımı yaptırmak", "web arayüz tasarımı", "mobil uygulama ekran tasarımı", "landing page tasarımı"],
    intro:
      "Kodlamaya geçmeden önce ekranları Figma'da çizdirmek, geliştirme maliyetini ve yeniden yapılan işi azaltır. Referans projelerinde gerçek ürün ekranları gösteren bir UI tasarımcısı seç.",
    deliverables: ["Figma'da ekran tasarımları (mobil ve masaüstü)", "Bileşen kütüphanesi ve stil rehberi", "Tıklanabilir prototip", "Geliştiriciye devir dosyaları"],
    brief: ["Ürünün ne yaptığı ve kullanıcısı", "Tasarlanacak ekranların listesi", "Marka kimliği hazır mı", "Beğendiğin uygulama/site örnekleri"],
    priceFactors: ["Ekran sayısı", "Tasarım sistemi kurulup kurulmayacağı", "Prototip ve animasyon detayı"],
    faqs: [
      { q: "UI ile UX arasındaki fark ne?", a: "UX kullanıcının akışını ve ihtiyacını araştırır, UI o akışın görsel arayüzünü tasarlar. Küçük projelerde bir tasarımcı ikisini birlikte yapabilir." },
      { q: "Tasarım dosyası bana mı ait olacak?", a: "Figma dosyasının senin hesabına devredileceğini sözleşmede yaz." },
    ],
  },
  {
    slug: "ux-tasarimi",
    service: "ux_tasarim",
    name: "UX Araştırma ve Tasarım",
    h1: "UX Araştırma ve Kullanıcı Deneyimi Tasarımı Yaptır",
    pro: "UX tasarımcısı",
    keywords: ["kullanıcı deneyimi danışmanlığı", "ux araştırması", "kullanılabilirlik testi", "dönüşüm oranı artırma", "kullanıcı akışı tasarımı"],
    intro:
      "Kullanıcılar kayıt olmadan çıkıyor, sepeti terk ediyor ya da bir özelliği bulamıyorsa sorun çoğu zaman görsellikte değil akıştadır. Araştırma ve test süreçlerini referanslarında gösteren bir UX tasarımcısı seç.",
    deliverables: ["Kullanıcı görüşmeleri veya kullanılabilirlik testleri", "Kullanıcı akışları ve wireframe'ler", "Sorun listesi ve önceliklendirilmiş öneriler", "Yeniden tasarlanmış akış prototipi"],
    brief: ["Çözmek istediğin somut problem", "Mevcut ürün ve analitik verilerin", "Hedef kullanıcıya erişim imkânın", "Sonucu nasıl ölçeceğin"],
    priceFactors: ["Görüşme/test sayısı", "İncelenecek akış sayısı", "Prototip ihtiyacı"],
    faqs: [
      { q: "UX araştırması küçük işletmeler için de gerekli mi?", a: "Kapsamı küçük tutarak evet: 5 kullanıcıyla yapılan basit bir test bile en büyük sorunları gösterir." },
      { q: "Sonuç sadece rapor mu olacak?", a: "Rapor mu, yeniden tasarlanmış ekranlar mı istediğini brief'te yaz; teslim edilecekler sözleşmeye geçer." },
    ],
  },
  {
    slug: "sosyal-medya-gorsel-tasarimi",
    service: "sosyal_medya_gorseli",
    name: "Sosyal Medya Görselleri",
    h1: "Sosyal Medya Görseli Tasarımı Yaptır",
    pro: "sosyal medya tasarımcısı",
    keywords: ["instagram post tasarımı", "sosyal medya tasarımcısı", "story tasarımı yaptırmak", "reklam görseli tasarımı", "canva tasarımcı"],
    intro:
      "Instagram, LinkedIn ya da reklam kampanyaların için düzenli ve markana uygun görseller hazırlatmak istiyorsan, referans projelerinde gerçek hesaplar için yaptığı işleri gösteren bir tasarımcı seç.",
    deliverables: ["Post, carousel ve story tasarımları", "Reklam görselleri (farklı ölçülerde)", "Düzenlenebilir şablonlar (Canva, Figma)", "Aylık içerik görsel seti"],
    brief: ["Hangi platformlar ve ölçüler", "Aylık kaç görsel gerektiği", "Marka renkleri, logo ve yazı tipi", "Metinleri kimin hazırlayacağı"],
    priceFactors: ["Görsel adedi ve sıklığı", "Animasyonlu içerik olup olmadığı", "Şablon teslimi isteyip istemediğin"],
    faqs: [
      { q: "Aylık paket mi, adet bazlı mı çalışmalıyım?", a: "Düzenli paylaşım yapıyorsan dönemlik iş tanımı, kampanya bazlı işte adet bazlı teklif daha uygundur." },
      { q: "Görselleri sonra kendim düzenleyebilir miyim?", a: "Düzenlenebilir şablon istediğini brief'te yazarsan Canva veya Figma dosyası teslim edilir." },
    ],
  },
  {
    slug: "sunum-tasarimi",
    service: "sunum_tasarimi",
    name: "Sunum Tasarımı",
    h1: "Sunum Tasarımı Yaptır",
    pro: "sunum tasarımcısı",
    keywords: ["powerpoint sunum hazırlatma", "yatırımcı sunumu tasarımı", "pitch deck tasarımı", "keynote sunum", "şirket tanıtım sunumu"],
    intro:
      "Yatırımcı sunumu, satış sunumu ya da konferans konuşması: içerik hazır ama görsel olarak ikna etmiyorsa bir sunum tasarımcısına yaptır. Referanslarında benzer sunumlar olan birini seç.",
    deliverables: ["Slayt tasarımı (PowerPoint, Keynote, Google Slides)", "Grafik, tablo ve ikon düzenleme", "Kurumsal sunum şablonu", "Düzenlenebilir kaynak dosya"],
    brief: ["Sunumun amacı ve dinleyicisi", "Mevcut taslak ve slayt sayısı", "Kullanılacak program", "Sunum tarihi"],
    priceFactors: ["Slayt sayısı", "İçerik düzenleme / metin yazımı ihtiyacı", "Özel illüstrasyon ve animasyon"],
    faqs: [
      { q: "İçeriği de tasarımcı mı yazar?", a: "Bazı tasarımcılar hikâye kurgusuna da yardım eder. İçeriğin hazır olup olmadığını brief'te yaz, teklif buna göre gelir." },
      { q: "Acil bir sunum için de teklif alabilir miyim?", a: "Evet, teslim tarihini teklif talebinde belirt. Tarih sözleşmeye yazılır." },
    ],
  },
  {
    slug: "ambalaj-tasarimi",
    service: "ambalaj_tasarimi",
    name: "Ambalaj Tasarımı",
    h1: "Ambalaj ve Etiket Tasarımı Yaptır",
    pro: "ambalaj tasarımcısı",
    keywords: ["etiket tasarımı yaptırmak", "kutu tasarımı", "ürün ambalajı tasarımı", "şişe etiketi tasarımı", "paketleme tasarımı"],
    intro:
      "Rafta ya da e-ticaret fotoğrafında ürününü ilk tanıtan şey ambalajıdır. Baskıya giden ambalaj işleri yapmış, referanslarında gerçek ürünler olan bir tasarımcı seç.",
    deliverables: ["Kutu, etiket veya poşet tasarımı", "Baskıya hazır dosyalar (bıçak izi, CMYK, taşma payı)", "3D önizleme / mockup", "Ürün serisi için varyasyonlar"],
    brief: ["Ürün, ölçüleri ve ambalaj tipi", "Matbaanın verdiği bıçak izi (varsa)", "Zorunlu bilgiler (içerik, barkod, yasal ibareler)", "Ürün serisinde kaç varyant olduğu"],
    priceFactors: ["Varyant sayısı", "Özel illüstrasyon ihtiyacı", "Baskı teknik hazırlığının karmaşıklığı"],
    faqs: [
      { q: "Matbaa ile tasarımcı arasındaki iletişimi kim yürütür?", a: "Bunu baştan konuş. Bazı tasarımcılar baskı kontrolüne de katılır; işin parçasıysa sözleşmeye yaz." },
      { q: "Yasal etiket bilgilerinden kim sorumlu?", a: "İçerik ve yasal ibarelerin doğruluğu ürün sahibindedir; tasarımcı verilen bilgiyi yerleştirir." },
    ],
  },

  // ─── Video ──────────────────────────────────────────────────
  {
    slug: "video-kurgu",
    service: "video_kurgu",
    name: "Video Kurgu",
    h1: "Video Kurgu Yaptır",
    pro: "video kurgucu",
    keywords: ["video edit yaptırmak", "video kurgucu arıyorum", "youtube video kurgu", "reels kurgu", "düğün videosu kurgu"],
    intro:
      "Ham görüntülerini izlenen bir videoya çevirecek birini arıyorsan, referans projelerinde senin istediğin formatta (YouTube, Reels, reklam, belgesel) iş olan bir kurgucu seç.",
    deliverables: ["Kurgu, kesme ve ritim düzenleme", "Altyazı, metin ve grafik yerleşimi", "Müzik ve ses dengeleme", "Platforma uygun ölçülerde çıktı (16:9, 9:16, 1:1)"],
    brief: ["Videonun amacı ve platformu", "Ham görüntü süresi ve nasıl paylaşacağın", "Beğendiğin örnek videolar", "Kaç video ve hangi sıklıkta"],
    priceFactors: ["Ham görüntü ve çıktı süresi", "Grafik/animasyon yoğunluğu", "Düzenli iş mi tek video mu"],
    faqs: [
      { q: "Kurgucuya ne göndermeliyim?", a: "Ham görüntüler, varsa senaryo veya kaba bir sıra, logo ve kullanmak istediğin müzik/font. Büyük dosyaları bulut klasörüyle paylaş." },
      { q: "Müzik lisansından kim sorumlu?", a: "Telifsiz müzik kullanılıp kullanılmayacağını ve lisansı kimin alacağını teklifte netleştir." },
    ],
  },
  {
    slug: "motion-grafik",
    service: "motion_grafik",
    name: "Motion Grafik",
    h1: "Motion Grafik ve Animasyon Yaptır",
    pro: "motion tasarımcısı",
    keywords: ["animasyon video yaptırmak", "tanıtım animasyonu", "explainer video", "after effects uzmanı", "logo animasyonu"],
    intro:
      "Ürününü ya da hizmetini 60 saniyede anlatan bir animasyon, logo animasyonu veya sosyal medya için hareketli grafikler: tarzını beğendiğin bir motion tasarımcısını referanslarından seç.",
    deliverables: ["Tanıtım / explainer animasyonu", "Logo animasyonu", "Sosyal medya için hareketli grafikler", "Kaynak proje dosyaları (isteğe bağlı)"],
    brief: ["Videonun süresi ve anlatacağı mesaj", "Senaryo ve seslendirme hazır mı", "Beğendiğin animasyon tarzı örnekleri", "Kullanılacağı platformlar"],
    priceFactors: ["Süre ve sahne sayısı", "2D/3D ve illüstrasyon ihtiyacı", "Senaryo ve seslendirmenin dahil olup olmadığı"],
    faqs: [
      { q: "Senaryo yazmayı da yapan var mı?", a: "Bazı motion tasarımcıları senaryo ve storyboard da hazırlar; profilindeki hizmetlere ve referanslarına bak." },
      { q: "Revizyonlar hangi aşamada yapılmalı?", a: "En ucuz revizyon storyboard aşamasındadır. Onay adımlarını sözleşmede belirlemek sonradan yeniden yapılan işi azaltır." },
    ],
  },
  {
    slug: "renk-duzeltme",
    service: "renk_duzeltme",
    name: "Renk Düzeltme",
    h1: "Video Renk Düzeltme (Color Grading) Yaptır",
    pro: "colorist",
    keywords: ["color grading yaptırmak", "davinci resolve colorist", "video renk ayarı", "sinematik renk", "log görüntü renklendirme"],
    intro:
      "Kameradan çıkan görüntüyü sinematik ve tutarlı bir görünüme taşımak için önce/sonra örnekleri olan bir colorist seç. Hangi kamerayla çektiğini ve hedef görünümü yazman yeterli.",
    deliverables: ["Renk düzeltme (correction) ve stil (grading)", "Sahneler arası renk eşitleme", "Ten rengi düzeltmesi", "Platforma uygun final çıktı"],
    brief: ["Kamera, profil (Log/RAW) ve görüntü süresi", "Hedef görünüm için referans kareler", "Kurgu bitti mi (XML/EDL var mı)", "Teslim formatı"],
    priceFactors: ["Süre ve sahne sayısı", "Görüntü formatı", "Detay (maskeleme, takip) yoğunluğu"],
    faqs: [
      { q: "Kurgu bitmeden renk yapılır mı?", a: "Genelde hayır; renk, kurgu kilitlendikten sonra yapılır. Kurgu dosyasını (XML/EDL) teslim edebilmen işi hızlandırır." },
      { q: "LUT kullanmak yeterli değil mi?", a: "LUT bir başlangıç noktasıdır; sahneler arası tutarlılık ve ten rengi gibi işler elle düzeltme gerektirir." },
    ],
  },
  {
    slug: "seslendirme-dublaj",
    service: "seslendirme_dublaj",
    name: "Seslendirme ve Dublaj",
    h1: "Seslendirme ve Dublaj Yaptır",
    pro: "seslendirme sanatçısı",
    keywords: ["seslendirme yaptırmak", "reklam seslendirmesi", "dış ses", "santral anonsu seslendirme", "video dublaj"],
    intro:
      "Reklam, tanıtım videosu, e-öğrenme ya da santral anonsu için doğru sesi bulmanın en iyi yolu örnek kayıtları dinlemektir. Profilindeki ses örneklerine bakarak bir seslendirme sanatçısı seç.",
    deliverables: ["Stüdyo kalitesinde temiz ses kaydı", "Farklı ton/tempo alternatifleri", "Görüntüye senkron dublaj", "WAV/MP3 teslim"],
    brief: ["Metin ve yaklaşık süre", "İstediğin ses tonu (sıcak, kurumsal, enerjik...)", "Kullanım yeri ve süresi (yayın hakkı)", "Görüntüye senkron gerekip gerekmediği"],
    priceFactors: ["Metin uzunluğu", "Kullanım hakkı (TV, dijital, iç kullanım)", "Senkron dublaj ihtiyacı"],
    faqs: [
      { q: "Kullanım hakkı neden fiyatı etkiler?", a: "Aynı kayıt bir iç eğitim videosunda ve ulusal TV reklamında farklı değer taşır. Nerede ve ne kadar süre kullanılacağını teklif talebinde yaz." },
      { q: "Telaffuz hatası olursa?", a: "Metin hatası dışındaki düzeltmeler genelde revizyon hakkına girer; sayıyı sözleşmede görürsün." },
    ],
  },
  {
    slug: "video-cekimi",
    service: "cekim",
    name: "Video Çekimi",
    h1: "Video Çekimi Yaptır",
    pro: "kameraman",
    keywords: ["tanıtım filmi çekimi", "kameraman arıyorum", "ürün videosu çekimi", "etkinlik çekimi", "drone çekimi"],
    intro:
      "Tanıtım filmi, ürün videosu, etkinlik ya da röportaj çekimi için ekipmanı ve tarzı sana uyan bir kameraman/yönetmen seç. Konum ve tarihi baştan yazmak teklifi netleştirir.",
    deliverables: ["Çekim planı ve ekipman", "Profesyonel görüntü ve ses kaydı", "Kurgu (isteğe bağlı)", "Ham görüntü teslimi"],
    brief: ["Çekimin türü ve amacı", "Şehir, mekân ve tarih", "Kaç saat/gün süreceği", "Kurgunun da işe dahil olup olmadığı"],
    priceFactors: ["Çekim süresi ve ekip büyüklüğü", "Ekipman (ışık, drone, gimbal)", "Kurgu ve renk dahil mi"],
    faqs: [
      { q: "Başka şehirdeki bir kameramanla çalışabilir miyim?", a: "Evet, ama yol ve konaklama masraflarının kime ait olduğunu teklifte netleştir." },
      { q: "Ham görüntüleri alabilir miyim?", a: "Ham görüntü teslimini kapsamın parçası olarak yazmazsan varsayılan olmayabilir; sözleşmeye ekle." },
    ],
  },
  {
    slug: "3d-animasyon",
    service: "3d_animasyon",
    name: "3D Animasyon",
    h1: "3D Animasyon ve Modelleme Yaptır",
    pro: "3D animasyon sanatçısı",
    keywords: ["3d modelleme yaptırmak", "ürün 3d render", "mimari görselleştirme", "blender uzmanı", "3d tanıtım videosu"],
    intro:
      "Henüz üretilmemiş bir ürünün tanıtımı, mimari görselleştirme ya da karakter animasyonu: 3D işlerde kaliteyi en iyi önceki render'lar gösterir. Referans projelerinden tarzı uyan bir sanatçı seç.",
    deliverables: ["3D modelleme ve doku", "Fotogerçekçi render", "Animasyon ve kamera hareketi", "Kaynak dosya (isteğe bağlı)"],
    brief: ["Modellenecek nesne ve elindeki teknik çizim/ölçüler", "Fotogerçekçi mi stilize mi", "Süre veya görsel adedi", "Kullanım yeri (web, reklam, sunum)"],
    priceFactors: ["Modelin detay seviyesi", "Render süresi ve çözünürlük", "Animasyon uzunluğu"],
    faqs: [
      { q: "CAD dosyam var, işe yarar mı?", a: "Evet, mevcut CAD veya teknik çizim modelleme süresini ciddi azaltır. Brief'e ekle." },
      { q: "Render süresi teslim tarihini nasıl etkiler?", a: "Uzun animasyonlarda render saatler sürebilir; teslim tarihini bu süreyi hesaba katarak sözleşmeye yaz." },
    ],
  },

  // ─── İçerik ─────────────────────────────────────────────────
  {
    slug: "metin-yazarligi",
    service: "metin_yazarligi",
    name: "Metin Yazarlığı",
    h1: "Metin Yazarı Bul: Web, Reklam ve Ürün Metni Yazdır",
    pro: "metin yazarı",
    keywords: ["metin yazdırmak", "copywriter arıyorum", "reklam metni yazdırma", "web sitesi metni yazdırmak", "ürün açıklaması yazdırma"],
    intro:
      "Web sitesi metni, reklam sloganı, ürün açıklaması, e-posta: satışa dönüşen metin yazmak ayrı bir uzmanlık. Referans projelerinde gerçek marka metinleri olan bir yazar seç.",
    deliverables: ["Web sitesi ve açılış sayfası metinleri", "Reklam metinleri ve slogan alternatifleri", "Ürün açıklamaları", "Marka ses tonu rehberi"],
    brief: ["Ürün/hizmet ve hedef kitle", "Metnin yayınlanacağı yer ve uzunluğu", "Markanın ses tonu ve örnekleri", "Kaçınılması gereken ifadeler"],
    priceFactors: ["Kelime/sayfa sayısı", "Araştırma ihtiyacı", "Alternatif sayısı ve revizyonlar"],
    faqs: [
      { q: "Metin yazarı ile içerik yazarı arasındaki fark ne?", a: "Metin yazarı (copywriter) ikna ve satış odaklıdır; içerik yazarı bilgilendirici, uzun metinler (blog, rehber) üretir." },
      { q: "Metinlerin hakları kime ait?", a: "Teslimle birlikte kullanım haklarının sana geçtiğini sözleşmede belirt." },
    ],
  },
  {
    slug: "blog-icerigi",
    service: "blog_icerigi",
    name: "Blog İçeriği",
    h1: "Blog Yazısı Yazdır",
    pro: "içerik yazarı",
    keywords: ["blog yazarı arıyorum", "makale yazdırmak", "içerik yazarı", "seo uyumlu blog yazısı", "web sitesi için içerik"],
    intro:
      "Siten için düzenli, okunur ve konusuna hâkim blog yazıları istiyorsan, referans projelerinde yayınlanmış yazıları olan bir içerik yazarı seç. Konu listesini sen ver ya da yazardan öneri iste.",
    deliverables: ["Araştırmaya dayalı blog yazıları", "Başlık, alt başlık ve meta açıklama", "İç link önerileri", "Görsel önerileri"],
    brief: ["Sitenin konusu ve okuyucu kitlesi", "Konu listesi veya hedef anahtar kelimeler", "Yazı uzunluğu ve aylık adet", "Yayına sen mi o mu koyacak"],
    priceFactors: ["Yazı uzunluğu ve adedi", "Konunun uzmanlık gerektirmesi", "Anahtar kelime araştırmasının dahil olması"],
    faqs: [
      { q: "Yapay zekayla yazılmış içerik istemiyorum, nasıl belirtirim?", a: "Brief'e açıkça yaz ve sözleşmenin kapsamına ekle. Yazarın önceki yayınlanmış işlerine bakmak da iyi bir sinyaldir." },
      { q: "Yazılar Google'da sıralama garantisi verir mi?", a: "Hiçbir içerik sıralama garantisi veremez. İyi içerik şansını artırır; bunu vaat eden tekliflere dikkat et." },
    ],
  },
  {
    slug: "ceviri",
    service: "ceviri",
    name: "Çeviri",
    h1: "Çeviri Yaptır",
    pro: "çevirmen",
    keywords: ["ingilizce çeviri yaptırmak", "web sitesi çevirisi", "teknik çeviri", "akademik çeviri", "yerelleştirme hizmeti"],
    intro:
      "Web sitesi, uygulama, sözleşme ya da katalog çevirisi için dil çiftinde ve konuda deneyimli bir çevirmen seç. Makine çevirisinin yetmediği yerde fark yaratan şey alan bilgisidir.",
    deliverables: ["Dil çiftine uygun çeviri", "Terim listesi (glossary)", "Redaksiyon / son okuma", "Uygulama/site için yerelleştirme dosyaları"],
    brief: ["Kaynak ve hedef dil", "Kelime sayısı ve dosya formatı", "Konu alanı (hukuk, tıp, yazılım, pazarlama)", "Teslim tarihi"],
    priceFactors: ["Kelime sayısı ve dil çifti", "Alan uzmanlığı", "Redaksiyon ve yerelleştirme ihtiyacı"],
    faqs: [
      { q: "Yeminli çeviri de alabilir miyim?", a: "Yeminli/noter onaylı çeviri resmi bir süreçtir; çevirmenin bu yetkisi olup olmadığını teklif aşamasında sor." },
      { q: "Uygulamamın çevirisi için dosya formatı önemli mi?", a: "Evet. JSON, XLIFF, PO gibi formatları çevirmene olduğu gibi gönder; kod yapısının bozulmaması kabul koşulun olsun." },
    ],
  },
  {
    slug: "seo-icerik",
    service: "seo_icerik",
    name: "SEO İçeriği",
    h1: "SEO Uyumlu İçerik Yazdır",
    pro: "SEO içerik yazarı",
    keywords: ["seo makale yazdırmak", "seo uyumlu metin", "anahtar kelime odaklı içerik", "kategori metni yazdırma", "google için içerik"],
    intro:
      "Arama motorunda görünmek için yazılan içerik, okuyanı da tatmin etmek zorunda. Anahtar kelime araştırmasından yayına kadar süreci referanslarıyla gösteren bir yazar seç.",
    deliverables: ["Anahtar kelime ve rakip araştırması", "Arama niyetine uygun yazı planı", "SEO uyumlu yazı, başlık ve meta açıklama", "İç link ve şema önerileri"],
    brief: ["Sitenin adresi ve sektörü", "Hedeflediğin aramalar ya da ürünler", "Mevcut içeriğin durumu", "Aylık içerik hacmi"],
    priceFactors: ["Araştırma derinliği", "Yazı adedi ve uzunluğu", "Mevcut içerik güncellemesi"],
    faqs: [
      { q: "SEO içeriği ile SEO hizmeti aynı şey mi?", a: "Hayır. SEO içeriği yazı üretir; SEO hizmeti teknik altyapı, site içi optimizasyon ve bağlantı stratejisini de kapsar." },
      { q: "Ne zaman sonuç görürüm?", a: "Yeni içeriğin aramada yerleşmesi haftalar ile aylar sürebilir. Kesin süre ve sıralama vaadi veren tekliflere temkinli yaklaş." },
    ],
  },
  {
    slug: "teknik-dokumantasyon",
    service: "teknik_dokumantasyon",
    name: "Teknik Dokümantasyon",
    h1: "Teknik Dokümantasyon Yazdır",
    pro: "teknik yazar",
    keywords: ["kullanım kılavuzu yazdırma", "api dokümantasyonu", "teknik yazar arıyorum", "yazılım dokümantasyonu", "bilgi bankası yazımı"],
    intro:
      "Kullanıcı kılavuzu, API dokümanı, destek makaleleri: ürününü anlaşılır kılan metinler destek yükünü azaltır. Yayınlanmış dokümantasyon örnekleri olan bir teknik yazar seç.",
    deliverables: ["Kullanıcı kılavuzu ve nasıl yapılır rehberleri", "API referans dokümanı", "Bilgi bankası / SSS makaleleri", "Ekran görüntüsü ve diyagramlar"],
    brief: ["Ürün ve okuyucu (son kullanıcı mı geliştirici mi)", "Mevcut doküman durumu", "Yayın platformu (GitBook, Notion, kendi siten)", "Ürüne test erişimi"],
    priceFactors: ["Sayfa/makale sayısı", "Teknik derinlik", "Ekran görüntüsü ve diyagram ihtiyacı"],
    faqs: [
      { q: "Yazarın ürünü kullanması gerekir mi?", a: "Evet, iyi dokümantasyon için test hesabı veya demo erişimi ver." },
      { q: "İngilizce dokümantasyon da yazdırabilir miyim?", a: "Profilinde İngilizce iş örnekleri olan bir yazar seç ya da ayrıca çeviri hizmeti al." },
    ],
  },

  // ─── Pazarlama ──────────────────────────────────────────────
  {
    slug: "reklam-yonetimi",
    service: "reklam_yonetimi",
    name: "Reklam Yönetimi",
    h1: "Google ve Meta Reklam Yönetimi Hizmeti Al",
    pro: "reklam uzmanı",
    keywords: ["google ads uzmanı", "instagram reklam verme", "facebook reklam yönetimi", "meta ads uzmanı", "dijital reklam ajansı alternatifi"],
    intro:
      "Reklam bütçen var ama dönüşüm gelmiyorsa ya da kampanyaları kuracak birine ihtiyacın varsa, yönettiği kampanyaların sonuçlarını referans olarak gösteren bir reklam uzmanı seç.",
    deliverables: ["Hesap ve dönüşüm takibi kurulumu", "Kampanya, hedef kitle ve reklam kurgusu", "Düzenli optimizasyon", "Dönemsel performans raporu"],
    brief: ["Satılan ürün/hizmet ve hedef", "Aylık reklam bütçesi", "Kullanılan platformlar", "Mevcut hesap erişimi ve geçmiş veriler"],
    priceFactors: ["Yönetilen platform ve kampanya sayısı", "Reklam bütçesinin büyüklüğü", "Görsel/metin üretiminin dahil olması"],
    faqs: [
      { q: "Reklam bütçesi uzmana mı ödenir?", a: "Hayır. Reklam bütçesi doğrudan platforma (Google, Meta) senin kartınla ödenir; uzman yalnızca yönetim ücretini teklif eder. Hesaplar senin adına olmalı." },
      { q: "Belirli bir satış garantisi alabilir miyim?", a: "Reklam sonuçları ürüne, fiyata ve pazara bağlıdır. Garanti yerine ölçülebilir hedefler ve raporlama sıklığı üzerinde anlaşın." },
    ],
  },
  {
    slug: "sosyal-medya-yonetimi",
    service: "sosyal_medya_yonetimi",
    name: "Sosyal Medya Yönetimi",
    h1: "Sosyal Medya Yönetimi Hizmeti Al",
    pro: "sosyal medya uzmanı",
    keywords: ["sosyal medya yöneticisi arıyorum", "instagram hesap yönetimi", "sosyal medya ajansı", "içerik planlama", "linkedin hesap yönetimi"],
    intro:
      "İçerik planı, paylaşım, yorum ve mesaj yönetimi: hesaplarını düzenli yürütecek biri için yönettiği hesapları referans olarak gösteren bir uzman seç. Neyin dahil olduğunu yazılı netleştir.",
    deliverables: ["Aylık içerik takvimi", "Gönderi metinleri ve paylaşım", "Yorum ve mesaj yönetimi", "Aylık performans raporu"],
    brief: ["Hangi platformlar", "Haftalık paylaşım sayısı", "Görsel/video üretiminin kimde olduğu", "Markanın ses tonu ve hedef kitlesi"],
    priceFactors: ["Platform ve paylaşım sayısı", "Görsel ve video üretimi", "Topluluk yönetimi (DM, yorum) yoğunluğu"],
    faqs: [
      { q: "Takipçi artışı garanti edilir mi?", a: "Hayır, ve takipçi garantisi veren tekliflere dikkat et. Etkileşim ve erişim hedefleri konuşmak daha sağlıklıdır." },
      { q: "Hesap şifremi paylaşmalı mıyım?", a: "Meta Business Suite gibi araçlarla şifre paylaşmadan yetki verebilirsin. İş bitince yetkiyi kaldır." },
    ],
  },
  {
    slug: "seo-hizmeti",
    service: "seo",
    name: "SEO",
    h1: "SEO Hizmeti Al: Google'da Üst Sıralara Çık",
    pro: "SEO uzmanı",
    keywords: ["seo uzmanı arıyorum", "google'da üst sıraya çıkmak", "seo danışmanlığı", "site seo analizi", "arama motoru optimizasyonu"],
    intro:
      "Siten Google'da görünmüyorsa sorun teknik altyapı, içerik ya da otorite olabilir. Önceki projelerinde trafik artışını somut gösteren bir SEO uzmanı seç ve işe bir analizle başla.",
    deliverables: ["Teknik SEO analizi ve düzeltme listesi", "Anahtar kelime ve rakip araştırması", "Site içi optimizasyon (başlıklar, yapı, hız)", "İçerik ve bağlantı stratejisi"],
    brief: ["Sitenin adresi ve sektörü", "Hedeflediğin aramalar veya bölge", "Search Console / Analytics erişimi", "Siteye kimin değişiklik yapacağı"],
    priceFactors: ["Sitenin büyüklüğü", "Uygulamanın (geliştirme) dahil olup olmadığı", "Tek seferlik analiz mi sürekli çalışma mı"],
    faqs: [
      { q: "SEO'da sonuç ne zaman gelir?", a: "Rekabete ve sitenin durumuna göre aylar sürebilir. '1. sıra garantisi' veren tekliflere temkinli yaklaş." },
      { q: "Yerel işletmem için SEO farklı mı?", a: "Evet, Google İşletme Profili ve yerel aramalar ayrı çalışma gerektirir. Brief'te bölgeni belirt." },
    ],
  },
  {
    slug: "e-posta-pazarlama",
    service: "eposta_pazarlama",
    name: "E-posta Pazarlama",
    h1: "E-posta Pazarlama Hizmeti Al",
    pro: "e-posta pazarlama uzmanı",
    keywords: ["e-bülten hazırlatma", "mailchimp uzmanı", "e-posta otomasyonu", "newsletter tasarımı", "terk edilen sepet e-postası"],
    intro:
      "Müşteri listen varsa e-posta, en düşük maliyetli satış kanallarından biridir. Otomasyon akışları ve bülten tasarımı referansları olan bir uzmanla kurulum yaptır.",
    deliverables: ["E-posta altyapısı kurulumu (Klaviyo, Mailchimp vb.)", "Hoş geldin, terk edilen sepet gibi otomasyonlar", "Bülten şablonu ve metinleri", "Liste segmentasyonu ve raporlama"],
    brief: ["Liste büyüklüğü ve nasıl toplandığı (izinli mi)", "Kullanılan e-ticaret/CRM altyapısı", "Hedef: satış, sadakat, bilgilendirme", "Aylık gönderim sıklığı"],
    priceFactors: ["Otomasyon akışı sayısı", "Tasarım ve metin üretimi", "Entegrasyon karmaşıklığı"],
    faqs: [
      { q: "Satın alınmış listeye gönderim yapılabilir mi?", a: "İzinsiz ticari ileti hem yasal risk (İYS, KVKK) taşır hem de teslim edilebilirliği bozar. İzinli listeyle çalış." },
      { q: "İYS kaydı gerekli mi?", a: "Türkiye'de ticari elektronik ileti gönderen işletmeler için İleti Yönetim Sistemi yükümlülükleri vardır; uzmanla bu adımı konuş." },
    ],
  },
  {
    slug: "marka-stratejisi",
    service: "marka_stratejisi",
    name: "Marka Stratejisi",
    h1: "Marka Stratejisi Danışmanlığı Al",
    pro: "marka stratejisti",
    keywords: ["marka danışmanlığı", "markalaşma", "marka konumlandırma", "marka ismi bulma", "rebranding"],
    intro:
      "Kime, ne vaatle, rakiplerinden nasıl farklı konuştuğunu netleştirmeden yapılan tasarım ve reklam boşa gider. Konumlandırma çalışmalarını referanslarında gösteren bir stratejist seç.",
    deliverables: ["Pazar ve rakip analizi", "Hedef kitle ve konumlandırma", "Marka vaadi, mesaj ve ses tonu", "İsimlendirme (isteğe bağlı)"],
    brief: ["İşin ne yaptığı ve nerede olduğu", "Büyümenin önündeki engel", "Rakipler", "Kararı kimlerin vereceği"],
    priceFactors: ["Araştırma kapsamı (görüşme, anket)", "Atölye sayısı", "İsimlendirme ve kimliğe kadar uzanıp uzanmadığı"],
    faqs: [
      { q: "Marka stratejisi küçük işletme için gereksiz mi?", a: "Kapsam küçültülebilir: kısa bir konumlandırma çalışması bile tasarımcıya ve reklamcıya net bir brief verir." },
      { q: "Strateji sonrası tasarım da yapılır mı?", a: "Bazı freelancer'lar ikisini birlikte yapar; değilse çıkan strateji belgesiyle bir kurumsal kimlik tasarımcısından teklif alabilirsin." },
    ],
  },

  // ─── Diğer ──────────────────────────────────────────────────
  {
    slug: "proje-yonetimi",
    service: "proje_yonetimi",
    name: "Proje Yönetimi",
    h1: "Freelance Proje Yöneticisi Bul",
    pro: "proje yöneticisi",
    keywords: ["proje yöneticisi kiralamak", "yazılım projesi yönetimi", "scrum master freelance", "dışarıdan proje yönetimi", "ürün yöneticisi"],
    intro:
      "Birden fazla freelancer'la çalışıyorsan ya da teknik bir projeyi takip edecek zamanın yoksa, işi planlayıp takip edecek bir proje yöneticisi seç.",
    deliverables: ["Proje planı ve zaman çizelgesi", "Görev dağılımı ve takip (Jira, Trello, Notion)", "Haftalık durum raporu", "Risk ve kapsam yönetimi"],
    brief: ["Projenin amacı ve ekip büyüklüğü", "Kullanılan araçlar", "Haftalık beklenen süre", "Proje süresi"],
    priceFactors: ["Haftalık iş yükü", "Ekip ve proje büyüklüğü", "Teknik bilgi gereksinimi"],
    faqs: [
      { q: "Proje yöneticisi teknik bilgi bilmeli mi?", a: "Yazılım projelerinde temel teknik bilgi iletişimi hızlandırır. Profildeki referanslarda benzer projeler arayabilirsin." },
      { q: "Süreli bir iş için nasıl sözleşme yapılır?", a: "Dönem, haftalık kapsam ve teslim edilecek raporları sözleşmeye yazın; her dönem için yeni bir sözleşme oluşturulabilir." },
    ],
  },
  {
    slug: "is-danismanligi",
    service: "is_danismanligi",
    name: "İş Danışmanlığı",
    h1: "İş Danışmanlığı Al",
    pro: "iş danışmanı",
    keywords: ["girişim danışmanlığı", "iş planı hazırlatma", "işletme danışmanı", "büyüme danışmanlığı", "fiyatlandırma danışmanlığı"],
    intro:
      "İş planı, fiyatlandırma, süreç iyileştirme ya da büyüme stratejisi: tek bir soruna odaklanan, sonucu yazılı bir çıktıyla teslim eden bir danışman seç.",
    deliverables: ["Mevcut durum analizi", "İş planı veya finansal model", "Önceliklendirilmiş eylem listesi", "Görüşme ve takip seansları"],
    brief: ["Çözmek istediğin somut soru", "İşin büyüklüğü ve sektörü", "Elindeki veriler", "Beklediğin çıktı (rapor, model, sunum)"],
    priceFactors: ["Görüşme sayısı ve süresi", "Analiz derinliği", "Yazılı çıktının kapsamı"],
    faqs: [
      { q: "Danışmanlık nasıl teslim edilir?", a: "Danışmanlıkta 'teslim', yazılı bir rapor, model ya da sunumdur. Çıktıyı sözleşmede açıkça tanımla." },
      { q: "Gizlilik nasıl sağlanır?", a: "Paylaştığın bilgilerin gizliliğini sözleşmenin ek şartlarına yazabilirsin." },
    ],
  },
  {
    slug: "veri-girisi",
    service: "veri_girisi",
    name: "Veri Girişi",
    h1: "Veri Girişi Yaptır",
    pro: "veri girişi uzmanı",
    keywords: ["excel veri girişi", "ürün yükleme hizmeti", "veri düzenleme", "sanal asistan", "katalog girişi"],
    intro:
      "Ürün yükleme, Excel düzenleme, katalog girişi gibi zaman alan ama dikkat isteyen işleri bir uzmana yaptır. Örnek bir dosyayla neyi nasıl istediğini göstermen en net brief'tir.",
    deliverables: ["Excel/Google Sheets veri girişi ve temizliği", "E-ticaret ürün yükleme", "PDF'ten veri aktarma", "Kontrol ve hata raporu"],
    brief: ["Kaynak veri ve hedef format", "Kayıt/satır sayısı", "Örnek dolu bir satır", "Doğruluk kontrolü nasıl yapılacak"],
    priceFactors: ["Kayıt sayısı", "Kaynağın düzenliliği", "Kontrol ve doğrulama ihtiyacı"],
    faqs: [
      { q: "Kişisel veri içeren dosyaları paylaşabilir miyim?", a: "Kişisel veri varsa KVKK yükümlülüklerin devam eder; mümkünse anonimleştir ve gizlilik şartını sözleşmeye ekle." },
      { q: "Hatalı girişler olursa?", a: "Kabul edilebilir hata oranını ve düzeltme sürecini sözleşmede revizyon hakkı olarak tanımla." },
    ],
  },
];

const BY_SLUG = new Map(SERVICE_PAGES.map((p) => [p.slug, p]));
const BY_SERVICE = new Map(SERVICE_PAGES.map((p) => [p.service, p]));

export function servicePageBySlug(slug: string): ServicePage | null {
  return BY_SLUG.get(slug) ?? null;
}

export function servicePageForService(service: string): ServicePage | null {
  return BY_SERVICE.get(service) ?? null;
}

/** Up to `limit` other pages in the same category, for internal links. */
export function relatedServicePages(page: ServicePage, limit = 4): ServicePage[] {
  const category = serviceCategory(page.service);
  return SERVICE_PAGES.filter(
    (p) => p.slug !== page.slug && serviceCategory(p.service) === category,
  ).slice(0, limit);
}

export function servicePagePath(slug: string): string {
  return `/hizmetler/${slug}`;
}
