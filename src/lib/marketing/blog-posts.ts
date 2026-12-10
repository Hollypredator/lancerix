/**
 * Blog posts (/blog/<slug>). Written for the questions people search BEFORE
 * they know they want a freelancer: "logo yaptırmak ne kadar tutar", "web
 * sitesi yaptırırken nelere dikkat edilmeli", "brief nasıl yazılır". Each post
 * answers first (the `answer` paragraph is the extractable summary answer
 * engines quote), then links to the service pages that turn the reader into a
 * quote request.
 *
 * Same honesty rules as the service pages: no invented prices, statistics or
 * customer stories. Where a number would normally go, the post explains what
 * decides it.
 */
export type BlogSection = {
  h2: string;
  paragraphs: string[];
  list?: string[];
};

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  /** ISO date. */
  published: string;
  updated: string;
  /** Answer-first summary, rendered above the article body. */
  answer: string;
  sections: BlogSection[];
  /** Service page slugs to link at the end. */
  services: string[];
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "freelancer-nasil-bulunur",
    title: "Freelancer Nasıl Bulunur? İşine Doğru Kişiyi Seçmenin 7 Adımı",
    description:
      "Freelancer ararken ilan açıp yüzlerce teklif beklemek yerine referans projelere bakarak doğru kişiyi seçmenin adım adım yolu.",
    published: "2026-12-10",
    updated: "2026-12-10",
    answer:
      "Doğru freelancer'ı bulmanın en güvenilir yolu, fiyat listelerine değil daha önce yaptığı işlere bakmaktır. İşini bir paragrafta tanımla, o alanda referans projeleri sana benzeyen 2-3 kişi seç, aynı brief'le teklif iste, kapsamı ve teslim tarihini yazılı bir sözleşmeye bağla.",
    sections: [
      {
        h2: "1. İşi tek paragrafta tanımla",
        paragraphs: [
          "Arama yapmadan önce ne istediğini yaz: ne yapılacak, kim kullanacak, ne zamana lazım. 'Bir web sitesi' değil, 'diş kliniğim için 5 sayfalık, randevu formu olan, mobil uyumlu bir site' gibi. Bu paragraf hem doğru kişiyi seçmeni hem de karşılaştırılabilir teklif almanı sağlar.",
        ],
      },
      {
        h2: "2. Fiyata değil referans projelere bak",
        paragraphs: [
          "Bir freelancer'ın en dürüst özgeçmişi, bitirip teslim ettiği işlerdir. Profilde senin işine benzeyen en az bir proje görmek, kişinin bu işi daha önce uçtan uca bitirdiğini gösterir. Tarzı sana uymayan birinden 'benim için farklı yapar' diye beklemek çoğu zaman hayal kırıklığıyla biter.",
        ],
        list: [
          "Referans projelerde canlı link veya gerçek ekran görüntüsü var mı?",
          "Projeler senin sektörüne veya ölçeğine yakın mı?",
          "Profilde ne yaptığı net mi, yoksa 'her işi yaparım' mı yazıyor?",
        ],
      },
      {
        h2: "3. Az ama doğru kişiden teklif iste",
        paragraphs: [
          "Yüzlerce teklif toplamak seçimi kolaylaştırmaz, zorlaştırır. Lancerix'te ilan açmazsın: beğendiğin freelancer'ı seçer, doğrudan ondan teklif istersin. İki üç kişiye aynı brief'i göndermek karşılaştırma için yeterlidir.",
        ],
      },
      {
        h2: "4. Teklifte nelere bakmalı",
        paragraphs: [
          "Teklifi yalnızca fiyatla değerlendirme. Kapsamın ne kadar net yazıldığı, teslim tarihi, kaç revizyon hakkı olduğu ve ödemenin nasıl yapılacağı en az fiyat kadar önemlidir. Belirsiz bir teklif, işin ortasında sürpriz demektir.",
        ],
      },
      {
        h2: "5. Kısa bir görüşme yap",
        paragraphs: [
          "Teklif gelince 15 dakikalık bir görüşme, iletişim tarzını ve işi gerçekten anlayıp anlamadığını gösterir. Sorularının net cevaplanması, ileride yaşanacak yanlış anlamaların en iyi önleyicisidir.",
        ],
      },
      {
        h2: "6. Her şeyi yazılı sözleşmeye bağla",
        paragraphs: [
          "Kapsam, teslim tarihi, revizyon hakkı ve ödeme koşulu yazılı olmalı. Lancerix'te teklif kabul edildiğinde iki taraf aynı metni imzalar; ödeme aranızda, sözleşmede yazan şartlarla yapılır ve Lancerix komisyon almaz.",
        ],
      },
      {
        h2: "7. İlk işi küçük tut",
        paragraphs: [
          "Büyük bir projeye başlamadan önce küçük bir parçayla başlamak, iki tarafa da birbirini tanıma fırsatı verir. İyi giderse aynı kişiden bir sonraki iş için tekrar teklif istersin.",
        ],
      },
    ],
    services: ["web-sitesi-yaptirma", "logo-tasarimi", "video-kurgu", "sosyal-medya-yonetimi"],
  },
  {
    slug: "logo-yaptirmak-ne-kadar-tutar",
    title: "Logo Yaptırmak Ne Kadar Tutar? Fiyatı Belirleyen 6 Şey",
    description:
      "Logo fiyatları neden bu kadar farklı? Konsept sayısından telif devrine, logo tasarım fiyatını belirleyen etkenler ve doğru teklif almanın yolu.",
    published: "2026-12-10",
    updated: "2026-12-10",
    answer:
      "Logo fiyatını tek bir rakam değil kapsam belirler: kaç konsept sunulacağı, kaç revizyon hakkı olduğu, kurumsal kimlik setinin dahil olup olmadığı, kaynak dosyaların ve telif haklarının devredilip devredilmediği ve tasarımcının deneyimi. Aynı brief'i 2-3 tasarımcıya gönderip teklifleri bu maddelere göre karşılaştırmak en sağlıklı yoldur.",
    sections: [
      {
        h2: "Neden logo fiyatları bu kadar farklı?",
        paragraphs: [
          "İnternette çok ucuzundan çok pahalısına kadar logo teklifi görürsün. Fark çoğu zaman tasarımcının yeteneğinden önce kapsamdan gelir: biri tek bir konsept çizip PNG teslim eder, diğeri araştırma yapar, birden fazla yön sunar, vektör dosyalar ve kullanım kılavuzu verir. İkisi de 'logo' ama aynı iş değil.",
        ],
      },
      {
        h2: "Fiyatı belirleyen 6 şey",
        paragraphs: ["Teklifleri karşılaştırırken şu maddeleri yan yana koy:"],
        list: [
          "Konsept sayısı: kaç farklı yön sunulacak?",
          "Revizyon hakkı: seçilen konsept üzerinde kaç tur düzeltme yapılacak?",
          "Teslim dosyaları: vektör (AI, SVG, PDF), renkli/tek renk/negatif versiyonlar var mı?",
          "Kimlik seti: kartvizit, renk paleti, yazı tipi, kılavuz dahil mi?",
          "Telif ve kullanım hakkı: logonun tüm hakları sana devrediliyor mu?",
          "Tasarımcının deneyimi: referans projelerinde benzer markalar var mı?",
        ],
      },
      {
        h2: "Ucuz logonun gizli maliyeti",
        paragraphs: [
          "Hazır şablondan türetilmiş bir logo, başka markalarla benzerlik ya da marka tescilinde sorun çıkarabilir. Yalnızca düşük çözünürlüklü PNG teslim alırsan tabela veya baskı için yeniden tasarım yaptırman gerekebilir. Bu yüzden 'en ucuz' teklif çoğu zaman en ucuz sonuç değildir.",
        ],
      },
      {
        h2: "Doğru teklif almak için brief'e ne yazmalı?",
        paragraphs: [
          "Markanın adı ve ne iş yaptığı, hedef kitlen, beğendiğin ve beğenmediğin logo örnekleri, logonun nerede kullanılacağı. Bu dört bilgi, tasarımcının sana gerçekçi bir kapsam ve fiyat önermesini sağlar.",
        ],
      },
      {
        h2: "Lancerix'te logo tasarımcısı nasıl seçilir?",
        paragraphs: [
          "Logo tasarımı yapan freelancer'ların profillerinde referans projeleri görürsün. Tarzını beğendiğin birini seç, brief'ini yaz ve teklif iste. Teklif; fiyat, teslim tarihi ve revizyon hakkıyla gelir; kabul ettiğinde ikiniz aynı sözleşmeyi imzalarsınız. Ödeme doğrudan tasarımcıyla aranızda yapılır.",
        ],
      },
    ],
    services: ["logo-tasarimi", "kurumsal-kimlik-tasarimi", "ambalaj-tasarimi"],
  },
  {
    slug: "web-sitesi-yaptirirken-dikkat-edilmesi-gerekenler",
    title: "Web Sitesi Yaptırırken Dikkat Edilmesi Gereken 10 Şey",
    description:
      "Web sitesi yaptırmadan önce bilmen gerekenler: alan adı ve hosting kimde olmalı, hazır tema mı özel tasarım mı, teklifte ve sözleşmede neler yazmalı.",
    published: "2026-12-10",
    updated: "2026-12-10",
    answer:
      "Web sitesi yaptırırken en önemli üç şey: alan adı, hosting ve yönetim paneli hesaplarının senin adına açılması; kapsamın (sayfa sayısı, özellikler, metin ve görsellerin kimde olduğu) yazılı netleşmesi; teslim tarihi ve revizyon hakkının sözleşmeye girmesi. Geliştiriciyi seçerken de fiyat yerine yayında olan referans sitelere bak.",
    sections: [
      {
        h2: "Başlamadan önce",
        paragraphs: ["Bir geliştiriciyle konuşmadan önce bu soruların cevabını bilmek, hem süreyi hem bütçeyi korur."],
        list: [
          "Sitenin tek bir amacı ne? (randevu almak, ürün satmak, güven vermek)",
          "Kaç sayfa olacak ve her sayfada ne anlatılacak?",
          "Metinleri ve fotoğrafları kim hazırlayacak?",
          "Siteyi sonra kendin mi güncelleyeceksin?",
        ],
      },
      {
        h2: "Alan adı ve hosting senin adına olsun",
        paragraphs: [
          "En sık yaşanan sorunlardan biri, alan adının ya da hostingin geliştiricinin hesabında kalmasıdır. İlişki bittiğinde siteye erişimi kaybedebilirsin. Hesapları kendi adına aç, geliştiriciye yetki ver; iş bitince yetkiyi geri al.",
        ],
      },
      {
        h2: "Hazır tema mı, özel tasarım mı?",
        paragraphs: [
          "Hazır tema hızlı ve daha uygun maliyetlidir ama başka sitelere benzer. Özel tasarım markana göre çizilir, daha uzun sürer. Teklif isterken hangisini istediğini yazarsan fiyatlar karşılaştırılabilir olur.",
        ],
      },
      {
        h2: "Teklifte mutlaka olması gerekenler",
        paragraphs: ["Belirsiz teklif, sonradan 'o işe dahil değildi' tartışması demektir. Teklifte şunları ara:"],
        list: [
          "Sayfa listesi ve özellikler (form, blog, çoklu dil, ödeme)",
          "Mobil uyum ve temel SEO ayarlarının dahil olup olmadığı",
          "Teslim tarihi",
          "Revizyon hakkı sayısı",
          "Teslimden sonra destek süresi",
        ],
      },
      {
        h2: "SEO'yu baştan düşün",
        paragraphs: [
          "Sayfa başlıkları, açıklamalar, site haritası ve hız sonradan eklenebilir ama baştan yapılması daha ucuzdur. Geliştiriciye temel SEO ayarlarının teslimin parçası olup olmadığını sor.",
        ],
      },
      {
        h2: "Teslimi nasıl kabul etmeli?",
        paragraphs: [
          "Siteyi telefonda ve bilgisayarda kendin gez, formları gerçekten gönder, bütün linklere tıkla. Eksikleri tek bir listede ilet. Lancerix sözleşmesinde imzadan sonra revizyon haklarını panelden kullanırsın; kaç hakkın kaldığı her iki tarafa da görünür.",
        ],
      },
    ],
    services: ["web-sitesi-yaptirma", "cms-kurulumu", "domain-hosting", "web-sitesi-bakim-teknik-destek"],
  },
  {
    slug: "brief-nasil-yazilir",
    title: "İyi Bir Brief Nasıl Yazılır? Freelancer'a Gönderebileceğin Şablon",
    description:
      "Bir freelancer'dan doğru teklif almanın yolu iyi bir brief'ten geçer. Tasarım, yazılım ve video işleri için kopyalayıp kullanabileceğin brief şablonu.",
    published: "2026-12-10",
    updated: "2026-12-10",
    answer:
      "İyi bir brief beş soruyu cevaplar: ne yapılacak, kimin için, neden (amaç), nasıl görünmeli (örnekler) ve ne zamana. Bir sayfayı geçmemeli, beğendiğin ve beğenmediğin örnekleri içermeli ve 'olmazsa olmaz' ile 'olsa iyi olur' maddelerini ayırmalı.",
    sections: [
      {
        h2: "Brief neden bu kadar önemli?",
        paragraphs: [
          "Freelancer'ın sana verdiği fiyat ve tarih, brief'te ne yazdığına göre şekillenir. Eksik bir brief iki sonuç doğurur: ya güvenlik payı eklenmiş yüksek bir teklif ya da işin ortasında 'bu kapsamda yoktu' tartışması.",
        ],
      },
      {
        h2: "Kopyalayabileceğin brief şablonu",
        paragraphs: ["Aşağıdaki başlıkları teklif isterken doldurman yeterli:"],
        list: [
          "İş: Tek cümlede ne yapılacak?",
          "Amaç: Bu iş bittiğinde ne değişecek? (daha çok randevu, yeni ürün lansmanı...)",
          "Hedef kitle: Kim kullanacak ya da görecek?",
          "Örnekler: Beğendiğin 2-3 örnek ve neyini beğendiğin; beğenmediğin bir örnek",
          "Olmazsa olmazlar: Mutlaka olması gereken 3-5 madde",
          "Sonra eklenebilir: Şimdi şart olmayanlar",
          "Elindekiler: Logo, metin, görsel, erişim bilgileri",
          "Tarih: Ne zamana lazım, sabit bir son tarih var mı?",
        ],
      },
      {
        h2: "Tasarım işi için ek sorular",
        paragraphs: [
          "Renk tercihleri, kullanılacağı yerler (baskı, dijital), marka kişiliği (ciddi, samimi, lüks) ve rakiplerin. Tasarımcıya 'güzel olsun' demek yerine 'güven veren ama soğuk olmayan' gibi tarifler daha işe yarar.",
        ],
      },
      {
        h2: "Yazılım işi için ek sorular",
        paragraphs: [
          "Mevcut bir sistem var mı, hangi teknolojiyle yazıldı, kodu kim devralacak, hangi hesaplara erişim verilecek? Tasarım hazırsa Figma linkini ekle.",
        ],
      },
      {
        h2: "Video işi için ek sorular",
        paragraphs: [
          "Platform ve ölçü (YouTube 16:9, Reels 9:16), süre, ham görüntünün miktarı, müzik tercihi ve örnek videolar.",
        ],
      },
      {
        h2: "Brief'ten sözleşmeye",
        paragraphs: [
          "Lancerix'te teklif istediğinde yazdığın başlık ve açıklama freelancer'a gider; teklif bu metne göre hazırlanır ve kabul edilince kapsam sözleşmeye geçer. Yani iyi bir brief, iyi bir sözleşmenin ilk taslağıdır.",
        ],
      },
    ],
    services: ["logo-tasarimi", "ui-tasarimi", "fullstack-gelistirme", "video-kurgu"],
  },
  {
    slug: "freelancer-ile-sozlesme",
    title: "Freelancer ile Çalışırken Sözleşmede Olması Gereken 8 Madde",
    description:
      "Freelancer ile çalışırken anlaşmazlıkların çoğu yazılı olmayan konulardan çıkar. Kapsam, teslim tarihi, revizyon hakkı, ödeme ve telif için sözleşme kontrol listesi.",
    published: "2026-12-10",
    updated: "2026-12-10",
    answer:
      "Freelancer sözleşmesinde en az şu maddeler olmalı: işin kapsamı, teslim tarihi, revizyon hakkı sayısı, ödeme tutarı ve koşulu, teslim edilecek dosyalar, telif ve kullanım hakları, gizlilik ve işin iptal edilmesi durumunda ne olacağı. Bu yazı hukuki danışmanlık değildir; büyük işlerde bir avukata danışmak gerekir.",
    sections: [
      {
        h2: "Neden yazılı sözleşme?",
        paragraphs: [
          "Freelancer ile müşteri arasındaki sorunların çoğu kötü niyetten değil, farklı beklentilerden çıkar. 'Revizyon dahil' ifadesi bir taraf için iki tur, diğeri için sınırsız anlamına gelebilir. Yazılı ve net bir metin bu boşlukları kapatır.",
        ],
      },
      {
        h2: "Kontrol listesi",
        paragraphs: ["Bir sözleşmeyi imzalamadan önce şu maddeleri ara:"],
        list: [
          "Kapsam: Ne yapılacak, ne yapılmayacak?",
          "Teslim tarihi: Kesin bir tarih.",
          "Revizyon hakkı: Kaç tur düzeltme dahil?",
          "Ödeme: Tutar, para birimi, ne zaman ve nasıl (peşin, aşamalı, teslimde).",
          "Teslim edilecekler: Dosya formatları, kaynak dosyalar, erişimler.",
          "Telif ve kullanım hakkı: Teslimden sonra kimde?",
          "Gizlilik: Paylaşılan bilgilerin kullanımı.",
          "İptal: İş yarıda kalırsa yapılan kısmın durumu.",
        ],
      },
      {
        h2: "Revizyon hakkı nasıl tanımlanmalı?",
        paragraphs: [
          "Revizyon sayı olarak yazılmalı. Lancerix sözleşmelerinde revizyon hakkı 0 ile 10 arasında bir sayıdır; imzadan sonra müşteri her revizyon talebinde bir hak kullanır ve kalan hak iki tarafa da görünür. Böylece 'bir küçük değişiklik daha' tartışması sayıya bağlanır.",
        ],
      },
      {
        h2: "Ödeme koşulu",
        paragraphs: [
          "Peşin, yarı yarıya ya da teslimde ödeme: hangisi seçilirse seçilsin, yazılı olmalı. Lancerix'te ödeme platform üzerinden geçmez; taraflar sözleşmede yazan koşulla doğrudan ödeşir ve Lancerix komisyon almaz.",
        ],
      },
      {
        h2: "Hazır şablon mu, sıfırdan metin mi?",
        paragraphs: [
          "Küçük ve orta ölçekli işlerde, maddeleri doldurulmuş standart bir sözleşme çoğu ihtiyacı karşılar. Lancerix'te teklif kabul edildiğinde kapsam, tarih, revizyon hakkı ve ödeme notu sözleşme metnine otomatik yerleşir ve iki taraf da imzalar.",
        ],
      },
    ],
    services: ["web-sitesi-yaptirma", "logo-tasarimi", "mobil-uygulama-gelistirme"],
  },
  {
    slug: "ajans-mi-freelancer-mi",
    title: "Ajans mı Freelancer mı? Hangi İş İçin Hangisi Daha Mantıklı",
    description:
      "Web sitesi, logo, sosyal medya ya da reklam işin için ajansla mı freelancer'la mı çalışmalısın? Maliyet, hız, iletişim ve risk açısından karşılaştırma.",
    published: "2026-12-10",
    updated: "2026-12-10",
    answer:
      "Tek bir uzmanlık gerektiren, kapsamı net işlerde (logo, web sitesi, video kurgu, blog yazısı) freelancer genelde daha hızlı ve daha düşük maliyetlidir, çünkü işi yapan kişiyle doğrudan konuşursun. Birçok uzmanlığın aynı anda koordine edilmesi gereken büyük ve sürekli işlerde ajans daha uygun olabilir.",
    sections: [
      {
        h2: "Freelancer'ın avantajları",
        list: [
          "İşi yapan kişiyle doğrudan iletişim, arada hesap yöneticisi yok",
          "Genel giderler daha düşük olduğu için çoğu zaman daha uygun teklif",
          "Kararlar daha hızlı alınır",
          "Referans projeler doğrudan o kişinin işidir",
        ],
        paragraphs: [],
      },
      {
        h2: "Ajansın avantajları",
        list: [
          "Tasarım, yazılım, içerik gibi birden fazla uzmanlık tek çatı altında",
          "Kişi tatile çıksa ya da ayrılsa iş durmaz",
          "Büyük ve uzun soluklu kampanyalarda koordinasyon",
        ],
        paragraphs: [],
      },
      {
        h2: "Hangi iş için hangisi?",
        paragraphs: [
          "Logo, kurumsal kimlik, tanıtım sitesi, video kurgu, blog yazıları, reklam kurulumu gibi tanımlı işlerde freelancer çoğunlukla yeterlidir. Aynı anda marka stratejisi, web, reklam ve içerik üretimini bir arada yürütmen gerekiyorsa ajans ya da birkaç freelancer'ı koordine eden bir proje yöneticisi düşünebilirsin.",
        ],
      },
      {
        h2: "Freelancer riskini nasıl azaltırsın?",
        paragraphs: [
          "Referans projelere bak, kapsamı yazılı netleştir, teslim tarihini ve revizyon hakkını sözleşmeye koy, hesapları (alan adı, reklam hesabı, sosyal medya) kendi adına tut. Bu dört adım, freelancer ile çalışmanın en sık görülen risklerini büyük ölçüde azaltır.",
        ],
      },
    ],
    services: ["sosyal-medya-yonetimi", "reklam-yonetimi", "proje-yonetimi", "kurumsal-kimlik-tasarimi"],
  },
  {
    slug: "e-ticaret-sitesi-kurmak",
    title: "E-ticaret Sitesi Kurmak: Başlamadan Önce Bilmen Gereken Her Şey",
    description:
      "E-ticaret sitesi açmak isteyenler için altyapı seçimi, sanal POS, kargo, yasal sayfalar ve kurulumu bir freelancer'a yaptırırken dikkat edilecekler.",
    published: "2026-12-10",
    updated: "2026-12-10",
    answer:
      "E-ticaret sitesi kurmadan önce dört kararı vermelisin: hangi altyapı (hazır SaaS mı, açık kaynak mı), hangi ödeme sağlayıcısı, hangi kargo firması ve ürünleri kimin yükleyeceği. Mesafeli satış sözleşmesi, KVKK aydınlatma metni gibi yasal sayfalar da yayından önce hazır olmalı.",
    sections: [
      {
        h2: "Altyapı seçimi",
        paragraphs: [
          "Hazır altyapılar (Shopify, ikas, Ticimax gibi) aylık ücretle çalışır, kurulumu hızlıdır ve teknik bakım sağlayıcıdadır. Açık kaynak çözümler (WooCommerce gibi) daha esnektir ama barındırma ve güncelleme senin sorumluluğundadır. Ürün sayın, bütçen ve teknik bilgin seçimi belirler.",
        ],
      },
      {
        h2: "Ödeme ve kargo",
        paragraphs: [
          "Sanal POS veya ödeme sağlayıcısı başvurusu birkaç gün sürebilir; kuruluma başlamadan başvur. Kargo firmasıyla entegrasyon, sipariş başına elle etiket hazırlama yükünü ortadan kaldırır.",
        ],
      },
      {
        h2: "Yasal sayfalar",
        list: [
          "Mesafeli satış sözleşmesi",
          "Ön bilgilendirme formu",
          "İptal ve iade koşulları",
          "KVKK aydınlatma metni ve çerez politikası",
        ],
        paragraphs: [
          "Bu metinlerin içeriği işletmene özel olmalı; bir hukukçudan destek almak iyi olur. Geliştirici sayfaları siteye yerleştirir, içeriğin doğruluğundan işletme sorumludur.",
        ],
      },
      {
        h2: "Kurulumu bir freelancer'a yaptırırken",
        paragraphs: [
          "Brief'te altyapı tercihini, ürün sayısını, ödeme ve kargo firmalarını ve pazaryeri entegrasyonu isteyip istemediğini yaz. Referans projelerinde yayında olan mağazalar gösteren bir geliştirici seç. Mağaza hesaplarının senin adına açılmasını ve teslimden sonra kısa bir kullanım eğitimini kapsama ekle.",
        ],
      },
      {
        h2: "Yayından sonra",
        paragraphs: [
          "Satış için trafik gerekir: ürün sayfalarının SEO'su, reklam ve sosyal medya. Bu işleri mağaza kurulumundan ayrı düşün ve her biri için o alanda referansı olan birinden teklif al.",
        ],
      },
    ],
    services: ["e-ticaret-sitesi-kurulumu", "reklam-yonetimi", "seo-hizmeti", "veri-girisi"],
  },
  {
    slug: "freelancer-olarak-musteri-bulmak",
    title: "Freelancer Olarak Müşteri Bulmak: Referans Projelerle Profil Kurma Rehberi",
    description:
      "Freelancer olarak müşteri bulmanın en kalıcı yolu iyi bir profil ve doğru referans projeleridir. Profil başlığı, biyografi ve referans seçimi için pratik rehber.",
    published: "2026-12-10",
    updated: "2026-12-10",
    answer:
      "Freelancer olarak müşteri bulmak için ucuz teklif yarışına girmek yerine seni seçtirecek bir profil kur: ne yaptığını tek cümlede anlatan bir başlık, kime nasıl yardım ettiğini anlatan kısa bir biyografi ve hedeflediğin işe en çok benzeyen 3 güçlü referans proje.",
    sections: [
      {
        h2: "Teklif yarışı yerine seçilmek",
        paragraphs: [
          "İlan sitelerinde aynı işe onlarca kişi teklif verir ve kazanan çoğu zaman en ucuz olandır. Lancerix ters çalışır: müşteri profillere bakar, işine uyan freelancer'ı seçer ve doğrudan ondan teklif ister. Yani rekabet fiyatta değil profilde.",
        ],
      },
      {
        h2: "Profil başlığı: ne yaptığını tek cümlede söyle",
        paragraphs: [
          "'Grafik tasarımcı' yerine 'Kafe ve restoranlar için logo ve menü tasarımı' gibi bir başlık, doğru müşteriye 'bu benim için' dedirtir. Uzmanlaşmak müşteri kaybettirmez, doğru müşteriyi getirir.",
        ],
      },
      {
        h2: "Biyografi: kime, nasıl yardım ediyorsun?",
        paragraphs: [
          "Üç dört cümle yeter: kimlerle çalışıyorsun, hangi problemi çözüyorsun, çalışma şeklin nasıl. Yetenek listesi yerine müşterinin kazancını anlat.",
        ],
      },
      {
        h2: "Referans projeleri nasıl seçmeli?",
        list: [
          "Hedeflediğin işe en çok benzeyen projeleri koy",
          "Her projede problemi, senin yaptığını ve sonucu kısaca yaz",
          "Gerçek ekran görüntüsü veya canlı link ekle",
          "Az ama güçlü: 3 iyi proje, 10 vasat projeden iyidir",
        ],
        paragraphs: [],
      },
      {
        h2: "Gelen talebe hızlı ve net teklif ver",
        paragraphs: [
          "Teklif talebi geldiğinde kapsamı, teslim tarihini, revizyon hakkını ve ödeme koşulunu net yaz. Belirsiz bir teklif, işi ve ilişkiyi baştan riske atar. Lancerix'te teklifin kabul edildiğinde aynı metin sözleşmeye dönüşür.",
        ],
      },
      {
        h2: "Profilini dışarıda da paylaş",
        paragraphs: [
          "Lancerix profilin herkese açık bir sayfadır. LinkedIn, Instagram biyografisi ya da e-posta imzana ekleyerek referanslarını tek bir linkte toplayabilirsin. Lancerix'te hesap açmak ücretsizdir.",
        ],
      },
    ],
    services: ["logo-tasarimi", "web-sitesi-yaptirma", "video-kurgu", "metin-yazarligi"],
  },
];

const BY_SLUG = new Map(BLOG_POSTS.map((p) => [p.slug, p]));

export function blogPostBySlug(slug: string): BlogPost | null {
  return BY_SLUG.get(slug) ?? null;
}

/** Posts that link to a given service page, for the service page's "Rehberler" box. */
export function blogPostsForService(serviceSlug: string): BlogPost[] {
  return BLOG_POSTS.filter((p) => p.services.includes(serviceSlug));
}
