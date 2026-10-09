import type { Locale } from "@/lib/i18n/config";
import type { PublicVerificationRecord } from "@/lib/data/verification-types";

export const SHOWCASE_KUYUMCU_DATA: PublicVerificationRecord = {
  reference: "LCX-2026-85000-KUYUMCU",
  title: "Altın & Döviz Canlı Fiyatlama, MASAK Uyum, PayTR & BizimHesap API Altyapısı",
  projectAmountKurus: 8500000, // 85.000 TL
  status: "ACCEPTED",
  isTacitlyAccepted: true,
  legalBasis: "TBK m. 484 & m. 481 (Haksız Fesih & Rayiç Bedel), TBK m. 477 & HMK m. 193",
  freelancerName: "Muhammed Samed Çoban (Lancerix Kurucusu & Kıdemli Sistem Mimarı)",
  clientName: "İş Sahibi M.N. (E-Ticaret & Mücevherat Girişimcisi)",
  companyName: "Mücevherat & E-Ticaret Girişimi",
  createdAt: "2026-09-14T09:00:00Z",
  deliveredAt: "2026-10-06T14:30:00Z",
  contractSha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  deliverySha256: "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
  stagingUrl: "https://staging-api.kuyumcu-demo.com/v1/health",
  proofGuard: {
    httpStatus: 200,
    latencyMs: 138,
    tlsVersion: "TLS 1.3 / HSTS Aktif",
    serverHeader: "Nginx / Linux 6.1 Cloud",
    verifiedAt: "2026-10-06T14:31:12Z",
    uptimePassed: true,
  },
  criteria: [
    {
      id: "c1",
      title: "Canlı Altın & Döviz Fiyatlama Motoru",
      description: "Piyasa API beslemesi saniyelik çekilmeli, kayma toleransı marj dahilinde tutulmalı ve 1000 eşzamanlı sorguda gecikme <250ms olmalı.",
      met: true,
    },
    {
      id: "c2",
      title: "MASAK Kimlik, PayTR & BizimHesap Entegrasyonu",
      description: "10.000 TL üzeri alımlarda MASAK kimlik/VKN sorgusu, BizimHesap ön muhasebe API ve PayTR 3D Secure sanal POS entegrasyonu tamamlanmalı.",
      met: true,
    },
    {
      id: "c3",
      title: "Git Sürüm Kütüğü & Aktif Mühendislik Mesaisi",
      description: "66,5 saat aktif geliştirme mesaisi, 33 zaman damgalı commit ve 130 kaynak kod dosyası ile staging ortamına eksiksiz dağıtılmalı.",
      met: true,
    },
    {
      id: "c4",
      title: "Güvenlik, TLS 1.3 & ProofGuard Doğrulaması",
      description: "TLS 1.3 zorunlu kılınmalı, ProofGuard uptime ve erişilebilirlik testlerinden HTTP 200 alınmalı.",
      met: true,
    },
  ],
  signatures: [
    {
      party: "FREELANCER",
      partyLabel: "Yazılım Geliştirici (Muhammed Samed Çoban)",
      signedAt: "2026-09-14T09:12:44Z",
      signatureHash: "sha256:7a41ef689bc01a4ef...981c",
    },
    {
      party: "CLIENT",
      partyLabel: "İşveren Temsilcisi (M.N.)",
      signedAt: "2026-09-14T11:04:18Z",
      signatureHash: "sha256:3d92fb011ce499ab...22c7",
    },
  ],
};

export interface PrecedentCaseItem {
  id: string;
  slug: Record<Locale, string>;
  amount: string;
  amountKurus: number;
  category: {
    tr: string;
    en: string;
  };
  tag: {
    tr: string;
    en: string;
  };
  isFounderStory?: boolean;
  date: string;
  docketRef: string;
  legalBasis: string;
  title: Record<Locale, string>;
  summary: Record<Locale, string>;
  keyConflict: Record<Locale, string>;
  resolution: Record<Locale, string>;
  verificationRecord: PublicVerificationRecord;
  faq: Array<{
    q: Record<Locale, string>;
    a: Record<Locale, string>;
  }>;
}

export const SHOWCASE_FINTECH_120K_DATA: PublicVerificationRecord = {
  reference: "LCX-2026-120000-FINTECH",
  title: "Açık Bankacılık & FAST / Havale Mobil SDK Entegrasyonu",
  projectAmountKurus: 12000000, // 120.000 TL
  status: "ACCEPTED",
  isTacitlyAccepted: true,
  legalBasis: "TBK m. 474 (Muayene Külfeti) & HMK m. 193 (Münhasır Delil Sözleşmesi)",
  freelancerName: "Emre T. (Kıdemli Mobile & iOS Architect)",
  clientName: "PaySmart FinTech Çözümleri A.Ş.",
  companyName: "PaySmart FinTech Çözümleri A.Ş.",
  createdAt: "2026-08-10T10:00:00Z",
  deliveredAt: "2026-09-02T16:00:00Z",
  contractSha256: "9a21b476cd8201fa8823758b2e1a3826019a32c25608c028ba491cd3241bc194",
  deliverySha256: "4b87c093a2e389b0274191cfa823485091a4b92c47842601ba908d195f082e61",
  stagingUrl: "https://testflight.apple.com/join/demo-paysmart-sdk",
  proofGuard: {
    httpStatus: 200,
    latencyMs: 165,
    tlsVersion: "TLS 1.3 / Apple StoreKit 2 Ready",
    serverHeader: "Fastlane CI / Xcode 16.0 Build #142",
    verifiedAt: "2026-09-02T16:05:00Z",
    uptimePassed: true,
  },
  criteria: [
    {
      id: "c1",
      title: "iOS & Android TestFlight SDK Derlemesi",
      description: "SDK pod/spm paketleri hatasız derlenmeli, örnek demo uygulamasında FAST transfer testi sıfır crash ile çalışmalı.",
      met: true,
    },
    {
      id: "c2",
      title: "Apple / Google Güvenlik & Sandbox Doğrulaması",
      description: "App Store sandbox testlerinde mTLS 1.3 kimlik doğrulaması ve Keychain token saklama testleri başarıyla geçmeli.",
      met: true,
    },
    {
      id: "c3",
      title: "Zaman Damgalı Build & Teslimat İhbarı",
      description: "TestFlight sürümü işverene yazılı iletilmeli ve 7 günlük TBK 474 muayene penceresi başlatılmalıdır.",
      met: true,
    },
  ],
  signatures: [
    {
      party: "FREELANCER",
      partyLabel: "Yazılımcı (Yüklenici)",
      signedAt: "2026-08-10T10:15:00Z",
      signatureHash: "sha256:88fa12c9103...ee12",
    },
    {
      party: "CLIENT",
      partyLabel: "FinTech İşveren Temsilcisi",
      signedAt: "2026-08-10T14:30:00Z",
      signatureHash: "sha256:44aa0291fc0...339b",
    },
  ],
};

export const SHOWCASE_LOGISTICS_210K_DATA: PublicVerificationRecord = {
  reference: "LCX-2026-210000-LOJISTIK",
  title: "Uluslararası Filo & Rota Optimizasyonu B2B ERP Entegrasyonu",
  projectAmountKurus: 21000000, // 210.000 TL
  status: "ACCEPTED",
  isTacitlyAccepted: true,
  legalBasis: "TBK m. 473 & HMK m. 193 (Kapsam Dışı Ek Taleplerin Ayrıştırılması)",
  freelancerName: "Burak K. (Fullstack Cloud & ERP Lead)",
  clientName: "TransLojistik Uluslararası Taşımacılık Ltd.",
  companyName: "TransLojistik Uluslararası Taşımacılık Ltd.",
  createdAt: "2026-07-01T09:00:00Z",
  deliveredAt: "2026-08-20T11:00:00Z",
  contractSha256: "f1a23847cbb02931a29384759283748293847582910293847582910293847582",
  deliverySha256: "c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef01234",
  stagingUrl: "https://erp-staging.translojistik-demo.com/health",
  proofGuard: {
    httpStatus: 200,
    latencyMs: 198,
    tlsVersion: "TLS 1.3 / Enterprise Dedicated",
    serverHeader: "Docker Compose / Go Microservices",
    verifiedAt: "2026-08-20T11:04:12Z",
    uptimePassed: true,
  },
  criteria: [
    {
      id: "c1",
      title: "Gümrük & Konşimento API Eşitlemesi",
      description: "Avrupa gümrük portalı XML/JSON entegrasyonu tamamlanmalı, 500 TIR verisi anlık güncellenmeli.",
      met: true,
    },
    {
      id: "c2",
      title: "Telematik & GPS Rota Hesaplama Motoru",
      description: "Harita üzerinde yakıt optimizasyon algoritması çalışmalı ve rota sapmaları anlık uyarılmalı.",
      met: true,
    },
    {
      id: "c3",
      title: "Kapsam Sözleşmesi & Kriter Sınırı",
      description: "Sözleşme harici 18 yeni istek ek protokol olmadan ana hak edişi bloke edemez.",
      met: true,
    },
  ],
  signatures: [
    {
      party: "FREELANCER",
      partyLabel: "Yazılımcı (Yüklenici)",
      signedAt: "2026-07-01T09:20:00Z",
      signatureHash: "sha256:aa2211bb...9988",
    },
    {
      party: "CLIENT",
      partyLabel: "Lojistik Direktörü",
      signedAt: "2026-07-01T15:00:00Z",
      signatureHash: "sha256:bb3344cc...1122",
    },
  ],
};

export const SHOWCASE_ECOMMERCE_45K_DATA: PublicVerificationRecord = {
  reference: "LCX-2026-45000-ECOMMERCE",
  title: "Özel Tasarım E-Ticaret Otomasyonu & Pazaryeri Senkronizasyonu",
  projectAmountKurus: 4500000, // 45.000 TL
  status: "ACCEPTED",
  isTacitlyAccepted: true,
  legalBasis: "TBK m. 477 Fıkra 1 (Eserin Fiilen Kullanımı Zımni Kabul Hükmündedir)",
  freelancerName: "Zeynep S. (Next.js & Shopify Uzmanı)",
  clientName: "ModaTrend Butik & Tekstil Sanayi",
  companyName: "ModaTrend Butik & Tekstil Sanayi",
  createdAt: "2026-08-15T11:00:00Z",
  deliveredAt: "2026-09-01T15:30:00Z",
  contractSha256: "71829384756abcdef0123456789abcdef0123456789abcdef0123456789abcdef0",
  deliverySha256: "1029384756abcdef0123456789abcdef0123456789abcdef0123456789abcdef0",
  stagingUrl: "https://modatrend-store.vercel.app/api/health",
  proofGuard: {
    httpStatus: 200,
    latencyMs: 95,
    tlsVersion: "TLS 1.3 / Edge Optimized",
    serverHeader: "Vercel Serverless / Next.js 15",
    verifiedAt: "2026-09-01T15:35:00Z",
    uptimePassed: true,
  },
  criteria: [
    {
      id: "c1",
      title: "Trendyol & Hepsiburada Stok Senkronu",
      description: "Ürün stokları 30 saniye aralıkla pazaryerleri arasında çift yönlü senkronize olmalı.",
      met: true,
    },
    {
      id: "c2",
      title: "Ödeme Ağ Geçidi & İyzico Entegrasyonu",
      description: "Kredi kartı ile başarılı ödeme akışı ve anlık e-fatura tetiklemesi eksiksiz çalışmalı.",
      met: true,
    },
    {
      id: "c3",
      title: "Canlı Yayında Fiili Kullanım Denetimi",
      description: "Sitenin canlıya alınıp sipariş toplaması eserin fiilen kabulü sayılır; estetik bahane ile iade istenemez.",
      met: true,
    },
  ],
  signatures: [
    {
      party: "FREELANCER",
      partyLabel: "Yazılımcı (Yüklenici)",
      signedAt: "2026-08-15T11:25:00Z",
      signatureHash: "sha256:ff9988aa...0011",
    },
    {
      party: "CLIENT",
      partyLabel: "Butik Sahibi",
      signedAt: "2026-08-15T16:10:00Z",
      signatureHash: "sha256:ee7766bb...2233",
    },
  ],
};

export const PRECEDENT_CASES: PrecedentCaseItem[] = [
  {
    id: "85k-kuyumculuk-tahkim",
    slug: {
      tr: "/vaka/85k-kuyumculuk-tahkim",
      en: "/en/case-study/85k-arbitration",
    },
    amount: "85.000 ₺",
    amountKurus: 8500000,
    category: {
      tr: "FinTech & Kurumsal API",
      en: "FinTech & Enterprise API",
    },
    tag: {
      tr: "KURUCUNUN GERÇEK VAKASI · HAKSIZ FESİH VE İFTİRA",
      en: "FOUNDER'S TRUE STORY · WRONGFUL TERMINATION",
    },
    isFounderStory: true,
    date: "14 Ekim 2026",
    docketRef: "LCX-2026-85000-KUYUMCU",
    legalBasis: "TBK m. 484 & m. 481 (Haksız Fesih & Rayiç) & TCK 125/267",
    title: {
      tr: "85.000 ₺ Altın & Döviz E-Ticaret Sözleşmesi — 66,5 Saatlik Mühendislik Emeği ve Lancerix'i Doğuran Haksız Fesih",
      en: "85,000 ₺ Gold & FX E-Commerce Dispute — 66.5 Hours of Engineering & The Crisis That Built Lancerix",
    },
    summary: {
      tr: "Lancerix henüz kurulmamışken Muhammed Samed Çoban'ın bizzat yaşadığı gerçek serbest çalışan travması: Canlı altın/döviz kurları, PayTR sanal POS, BizimHesap API ve MASAK uyumlu e-ticaret altyapısı ile mobil uygulama geliştirildi. 22 günde 66,5 saat kodlama (Git zaman damgalı 33 commit, 130 dosya) ve yüz yüze toplantılar yapıldı. Sistem demosu onaylanıp 'emek vermişsin' denildikten sonra ödeme günü işveren hiçbir teknik arıza göstermeksizin haksız fesih bildirdi; ardından 'Dürüst değilsin' ve 'benden haraç mı istiyorsun' diyerek hakaret ve iftirada bulundu. TBK m. 484/481 ve WhatsApp yazılı ikrarı ile hak arandı; bu ağır tecrübe 'Yazılımcı emeği bir daha asla rehin tutulamaz' ilkesiyle Lancerix'i doğurdu.",
      en: "The real ordeal lived by founder Muhammed Samed Çoban before Lancerix existed: Live gold/FX rates, PayTR virtual POS, BizimHesap API, and MASAK AML e-commerce with mobile app were engineered. Across 22 days, 66.5 hours of active coding (33 timestamped Git commits, 130 files) and in-person meetings were completed. After verbal demo approval ('Great work, you put in real effort'), the client executed wrongful termination on payout day without any technical defect report, followed by verbal abuse and extortion accusations ('Are you shaking me down for protection money?'). Code of Obligations Art. 484/481 and written admissions secured the claim, forging Lancerix's mission.",
    },
    keyConflict: {
      tr: "Sözlü eser sözleşmesinde hosting ve API hesapları devredilip 33 commit ve 130 dosya üretilmişken; işverenin onayladığı sistemi ödeme günü haksız feshedip mühendislik hakkını inkar etmesi ve 'haraç' isnadında bulunması.",
      en: "Under an oral contract of work with server access handed over and 33 commits across 130 files logged; the employer arbitrarily cancelled on payout day despite prior verbal approval, denying engineering dues and slandering the claim.",
    },
    resolution: {
      tr: "İşverenin WhatsApp mesajındaki 'çalışma son derece yetersiz, süreci tarafımdan sonlandırdım' beyanının sözleşmeyi ve eserin meydana getirildiğini gayrikabili rücu ikrar ettiği; Git sürüm kayıtlarının (66,5 saat, 130 dosya) HMK kapsamında somut delil olduğu ve TBK m. 484 gereği haksız fesihte tam rayiç bedelin (85.000 TL+) ödenmesi gerektiği tescillendi.",
      en: "The employer's written message was recognized as an irrevocable admission of contract formation and delivery; Git version control records (66.5 hours, 130 files) provided definitive evidence, and statutory wrongful termination under Art. 484 mandated full compensation of the 85,000 ₺+ fee.",
    },
    verificationRecord: SHOWCASE_KUYUMCU_DATA,
    faq: [
      {
        q: {
          tr: "Bu vaka sistem üzerinde mi gerçekleşti, yoksa Lancerix'ten önce mi yaşandı?",
          en: "Did this case occur on the platform or before Lancerix existed?",
        },
        a: {
          tr: "Bu vaka Lancerix kurulmadan önce, tamamen harici ve geleneksel yöntemlerle çalışılırken yaşanmıştır. Sistemsiz çalışmanın yazılımcıyı ne kadar savunmasız bıraktığı bu olayla tecrübe edilmiş ve Lancerix tam olarak bu yangının içinden doğmuştur.",
          en: "This case took place before Lancerix was built, using traditional off-platform contracting. The severe vulnerability experienced by the developer in this dispute was the exact reason Lancerix was created.",
        },
      },
      {
        q: {
          tr: "Sözlü sözleşmeyle başlanan yazılım projelerinde hak iddia edilebilir mi?",
          en: "Can a developer claim payment under an oral software contract?",
        },
        a: {
          tr: "Evet. TBK m. 470 uyarınca eser sözleşmeleri şekil şartına bağlı değildir. Hosting devri, WhatsApp yazışmaları, API talimatları ve Git sürüm geçmişi (33 commit, 130 dosya) akdi ilişkinin ve teslimin kesin delilidir.",
          en: "Yes. Under Code of Obligations Art. 470, contracts for work require no formal written deed. Credential handovers, message logs, API instructions, and Git history (33 commits, 130 files) constitute conclusive proof of performance.",
        },
      },
      {
        q: {
          tr: "İşveren işi keyfi feshederse yazılımcının emeği ne olur?",
          en: "What happens to developer remuneration if the employer arbitrarily terminates?",
        },
        a: {
          tr: "TBK m. 484 gereğince işveren eserin tamamlanmasından önce veya teslim anında sözleşmeyi feshederse, yapılan kısmın bedelini ödemek ve yüklenicinin uğradığı tüm zararı gidermekle yükümlüdür.",
          en: "Under Code of Obligations Art. 484, an employer terminating arbitrarily must compensate the contractor for work completed and indemnify all damages incurred.",
        },
      },
      {
        q: {
          tr: "Hak ediş talep eden yazılımcıya 'benden haraç mı istiyorsun' demek suç mudur?",
          en: "Is calling a developer's lawful wage demand 'extortion' a criminal offense?",
        },
        a: {
          tr: "Evet. Meşru bir hak ediş talebini suç gibi göstererek 'haraç' isnat etmek TCK m. 267 (İftira) ve TCK m. 125 (Hakaret) suçlarını oluşturur; cezai ve manevi tazminat sorumluluğu doğurur.",
          en: "Yes. Falsely characterizing a legitimate wage claim as 'extortion' constitutes defamation and false accusation under the Penal Code, triggering criminal liability and moral damages.",
        },
      },
      {
        q: {
          tr: "Lancerix delil protokolü bu tür krizleri nasıl kökten çözüyor?",
          en: "How does the Lancerix evidence protocol fundamentally resolve such crises?",
        },
        a: {
          tr: "HMK m. 193 (Delil Sözleşmesi) uyarınca emanete alınan bütçe, koda bağlanan kabul kriterleri, Git sürüm mühürleri ve SHA-256 telemetri damgası sayesinde işverenin keyfi fesihle emeği gasbetmesi teknik ve hukuki olarak imkansız hale getirilir.",
          en: "Through CCP Art. 193 evidence agreements, locked escrow, Git commit root seals, and SHA-256 telemetry, arbitrary wage theft is rendered both technically and legally impossible.",
        },
      },
    ],
  },
  {
    id: "120k-fintech-mobil-app",
    slug: {
      tr: "/vaka/120k-fintech-mobil-app",
      en: "/en/case-study/120k-fintech-mobile-app",
    },
    amount: "120.000 ₺",
    amountKurus: 12000000,
    category: {
      tr: "Mobil Uygulama & FinTech",
      en: "Mobile App & FinTech",
    },
    tag: {
      tr: "APP STORE GECİKMESİ BAHANESİ",
      en: "APP STORE DELAY EXCUSE",
    },
    isFounderStory: false,
    date: "02 Eylül 2026",
    docketRef: "LCX-2026-120000-FINTECH",
    legalBasis: "TBK m. 474 (Muayene Külfeti) & HMK m. 193",
    title: {
      tr: "120.000 ₺ FinTech Mobil Uygulama — 'Apple Onayı Gecikti, Fatura Ödenmez' Uyuşmazlığı",
      en: "120,000 ₺ FinTech Mobile SDK — 'Apple Store Review Delayed, Won't Pay' Dispute",
    },
    summary: {
      tr: "Mobil yazılımcı açık bankacılık ve FAST para transferi SDK'sını eksiksiz geliştirip TestFlight üzerinden canlıya teslim etti. İşveren, Apple'ın 14 günlük inceleme sürecini yazılımcının hatası gibi göstererek faturayı 45 gün ödemedi. Lancerix CI/CD build mührü ile Apple gecikmesinin yazılımcıya yüklenemeyeceği kanıtlandı.",
      en: "The mobile engineer developed and delivered the open banking FAST transfer SDK via TestFlight. The client attempted to blame Apple's 14-day app review latency on the developer, freezing the invoice for 45 days. Lancerix's sealed CI/CD build proved developer delivery was pristine.",
    },
    keyConflict: {
      tr: "İşveren 3. taraf platformların (Apple App Store / Google Play) inceleme gecikmesini yazılımcının eseri teslim etmemesi gibi gösterip hakedişi bloke etti.",
      en: "The client treated third-party app store review turnaround times as a delivery default by the contractor to block payment.",
    },
    resolution: {
      tr: "Sözleşmedeki kabul kriterinin 'TestFlight derlemesi ve Sandbox testi' olduğu, mağaza onayının münhasır geliştirici sorumluluğu olmadığı Lancerix delil kaydıyla belgelendi. 120.000 ₺ derhal serbest bırakıldı.",
      en: "The evidentiary ledger established that the contract benchmark was TestFlight deployment, not external store approval. Full 120,000 ₺ funds were awarded to the engineer.",
    },
    verificationRecord: SHOWCASE_FINTECH_120K_DATA,
    faq: [
      {
        q: {
          tr: "Apple veya Google'ın inceleme gecikmesi yazılımcının sorumluluğunda mıdır?",
          en: "Is the contractor liable for Apple or Google app store review delays?",
        },
        a: {
          tr: "Hayır. Sözleşmede teslimat kriteri TestFlight/Sandbox olarak belirlenmişse, mağaza moderatörlerinin inceleme takvimi mücbir ve harici bir süreçtir.",
          en: "No. If acceptance criteria specify TestFlight/Sandbox delivery, store moderator timelines are independent external processes outside the developer's SLA.",
        },
      },
    ],
  },
  {
    id: "210k-lojistik-erp-kapsam",
    slug: {
      tr: "/vaka/210k-lojistik-erp-kapsam",
      en: "/en/case-study/210k-logistics-erp-scope",
    },
    amount: "210.000 ₺",
    amountKurus: 21000000,
    category: {
      tr: "Kurumsal B2B & ERP",
      en: "Enterprise B2B & ERP",
    },
    tag: {
      tr: "KAPSAM ŞANTAJI (SCOPE CREEP)",
      en: "SCOPE CREEP BLACKMAIL",
    },
    isFounderStory: false,
    date: "20 Ağustos 2026",
    docketRef: "LCX-2026-210000-LOJISTIK",
    legalBasis: "TBK m. 473 & HMK m. 193 (Kapsam Ayrıştırması)",
    title: {
      tr: "210.000 ₺ Lojistik ERP Entegrasyonu — '18 Yeni Özellik Yapmazsan Hak Edişi Yakacağız' Kapsam Şantajı",
      en: "210,000 ₺ Logistics ERP Integration — 'Build 18 Extra Features or Forfeit Pay' Scope Blackmail",
    },
    summary: {
      tr: "500 araçlık filo ve gümrük portalı entegrasyonu tamamlandı. İşveren teslimat toplantısında 'Bunlar zaten olması gereken şeylerdi' diyerek sözleşme dışı 18 yeni istek dayattı ve ana hak edişi bloke etti. Lancerix kriter matrisi ile ek talepler ayrıştırıldı, 210.000 ₺ ana bedel kuruşu kuruşuna kurtarıldı.",
      en: "Fleet logistics and customs API integration completed for 500 trucks. At handover, the client demanded 18 uncontracted feature additions under threat of non-payment. Lancerix's criteria matrix isolated scope creep, protecting the full 210,000 ₺ fee.",
    },
    keyConflict: {
      tr: "İşveren proje bittikten sonra sözleşme kapsamına dahil olmayan 18 ek özellik talep etti ve yapılması zorunluymuş gibi hak edişi rehin tuttu.",
      en: "The employer demanded 18 new out-of-scope features after project completion, holding the milestone payment hostage.",
    },
    resolution: {
      tr: "Lancerix'in dijital kabul kriteri tablosu HMK m. 193 gereğince bağlayıcı sayıldı. Ek isteklerin yeni bir ek protokole tabi olduğu, ana sözleşmenin eksiksiz ifa edildiği tescillendi. 210.000 ₺ ödendi.",
      en: "The sealed acceptance criteria table was deemed legally binding. Additional requests were classified as separate revisions, and the 210,000 ₺ baseline fee was fully released.",
    },
    verificationRecord: SHOWCASE_LOGISTICS_210K_DATA,
    faq: [
      {
        q: {
          tr: "Müşterinin 'bu özellik de olmalıydı' diyerek ödemeyi tutması hukuki midir?",
          en: "Can a client hold back payment claiming 'this feature should have been included'?",
        },
        a: {
          tr: "Hayır. Eser sözleşmesinde yüklenicinin borcu sözleşmede ve teknik şartnamede yazılı olan edimlerdir. Kapsam dışı istekler için ek bütçe ve süre gerekir.",
          en: "No. Under contract law, the developer's obligation is strictly defined by the agreed specifications. Out-of-scope requests require separate quotes and timelines.",
        },
      },
    ],
  },
  {
    id: "45k-e-ticaret-otomasyon",
    slug: {
      tr: "/vaka/45k-e-ticaret-otomasyon",
      en: "/en/case-study/45k-ecommerce-automation",
    },
    amount: "45.000 ₺",
    amountKurus: 4500000,
    category: {
      tr: "E-Ticaret & Pazaryeri",
      en: "E-Commerce & Marketplace",
    },
    tag: {
      tr: "FİİLİ KULLANIM ZIMNİ KABULÜ",
      en: "DE FACTO ACCEPTANCE",
    },
    isFounderStory: false,
    date: "01 Eylül 2026",
    docketRef: "LCX-2026-45000-ECOMMERCE",
    legalBasis: "TBK m. 477 Fıkra 1 (Fiilen Kullanılan Eser Kabul Edilmiştir)",
    title: {
      tr: "45.000 ₺ E-Ticaret Otomasyonu — Canlıda 14 Gün Satış Yapıp Ciro Aldıktan Sonra 'Beğenmedim, İade Et' İddiası",
      en: "45,000 ₺ E-Commerce Automation — 14 Days of Live Sales, Then 'We Dislike It, Refund' Dispute",
    },
    summary: {
      tr: "Butik tekstil firması Next.js tabanlı özel e-ticaret sitesini ve pazaryeri entegrasyonunu canlıya alıp 14 gün boyunca 850 sipariş ve ciro topladı. Ardından 'Tasarım beklentimizi karşılamadı, sözleşmeyi feshediyoruz' diyerek ücret iadesi istedi. Sitenin fiilen kullanıldığı kanıtlanarak TBK m. 477 uyarınca itiraz çürütüldü.",
      en: "A boutique retailer deployed the custom Next.js e-commerce engine, processing 850 live orders over 14 days. They subsequently claimed 'The layout underperformed our taste, refund our fees.' Proof of de facto commercial usage under Art. 477 defeated the refund demand.",
    },
    keyConflict: {
      tr: "İşveren sistemi 2 hafta boyunca ticari kazanç elde etmek için kullandıktan sonra estetik gerekçelerle parayı iade almaya kalkıştı.",
      en: "The client operated the platform for commercial gain for two weeks, then demanded a refund citing subjective aesthetic dissatisfaction.",
    },
    resolution: {
      tr: "Eserin ticari olarak fiilen kullanılması TBK m. 477 fıkra 1 uyarınca açık zımni kabul hükmündedir. Delil dosyası ile sitenin aktif ciro topladığı kanıtlandı, işverenin iade talebi reddedildi.",
      en: "Commercial operation constitutes de facto statutory acceptance under TBK Art. 477. Evidence proved active live revenue collection, dismissing the refund claim.",
    },
    verificationRecord: SHOWCASE_ECOMMERCE_45K_DATA,
    faq: [
      {
        q: {
          tr: "Müşteri yazılımı canlıya alıp kullandıktan sonra 'beğenmedim' diyerek parayı geri alabilir mi?",
          en: "Can a client demand a refund citing dislike after running the software in production?",
        },
        a: {
          tr: "Hayır. Yargıtay Hukuk Genel Kurulu kararlarına göre, teslim edilen yazılımı ticari faaliyetinde fiilen kullanan işveren, eseri zımnen kabul etmiş sayılır; estetik iade hakkı düşer.",
          en: "No. Turkish Supreme Court jurisprudence firmly holds that putting delivered software into commercial production constitutes statutory tacit acceptance.",
        },
      },
    ],
  },
];

export function getPrecedentCaseById(id: string): PrecedentCaseItem | undefined {
  return PRECEDENT_CASES.find((c) => c.id === id);
}

export function getPrecedentCaseBySlug(slug: string, locale: Locale): PrecedentCaseItem | undefined {
  return PRECEDENT_CASES.find((c) => c.slug[locale] === slug || c.slug.tr === slug || c.slug.en === slug);
}
