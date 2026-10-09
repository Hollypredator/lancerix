import type { Locale } from "@/lib/i18n/config";

export interface PartyInfo {
  role: string;
  name: string;
  title: string;
  representative: string;
  avatar: string;
  claimSummary: string;
  demands: string;
}

export interface StoryChapter {
  index: string;
  day: string;
  title: string;
  date: string;
  summary: string;
  detail: string;
  badge: string;
  badgeColor: "emerald" | "amber" | "indigo" | "rose" | "cyan";
  technicalArtifact: {
    label: string;
    value: string;
  };
}

export interface CourtEvidenceItem {
  id: string;
  code: string;
  title: string;
  category: string;
  status: "VERIFIED" | "LEGAL_PROOF";
  legalCitation: string;
  summary: string;
  technicalData: Record<string, string>;
}

export interface CourtObjection {
  id: string;
  objectionTitle: string;
  employerArgument: string;
  courtRuling: "REJECTED" | "TIME_BARRED" | "UNSUBSTANTIATED";
  rulingTitle: string;
  rulingReasoning: string;
  legalBasis: string;
  evidenceRef: string;
}

export interface ArbitrationCaseCopy {
  metaTitle: string;
  metaDescription: string;
  courtHeader: {
    institution: string;
    chamber: string;
    caseNo: string;
    docketRef: string;
    sessionBadge: string;
    amount: string;
    amountLabel: string;
    decisionDate: string;
    statusBadge: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    storyCta: string;
    trialCta: string;
  };
  parties: {
    title: string;
    subtitle: string;
    claimant: PartyInfo;
    respondent: PartyInfo;
    tribunal: {
      name: string;
      title: string;
      role: string;
      authority: string;
    };
  };
  story: {
    title: string;
    subtitle: string;
    chapters: StoryChapter[];
  };
  courtroom: {
    title: string;
    subtitle: string;
    gavelPrompt: string;
    gavelStrikeLabel: string;
    gavelAudioNotice: string;
    stenographerTitle: string;
    stenographerLive: string;
    tabs: {
      phase1: string;
      phase2: string;
      phase3: string;
      phase4: string;
    };
    phase1: {
      title: string;
      description: string;
      claimantHeader: string;
      respondentHeader: string;
      contractDigestTitle: string;
      contractDigestItems: { label: string; value: string }[];
    };
    phase2: {
      title: string;
      description: string;
      probeTitle: string;
      probeStatusReady: string;
      probeStatusRunning: string;
      probeStatusSuccess: string;
      runProbeButton: string;
      evidences: CourtEvidenceItem[];
    };
    phase3: {
      title: string;
      description: string;
      selectPrompt: string;
      objections: CourtObjection[];
    };
    phase4: {
      title: string;
      description: string;
      decreeHeader: string;
      decreeSubheader: string;
      decreeNumber: string;
      verdictRulingTitle: string;
      verdictItems: string[];
      judicialReasoningTitle: string;
      judicialReasoning: string;
      signatureTitle: string;
      signatureClerk: string;
      signaturePresident: string;
      sha256Seal: string;
      downloadPdfCta: string;
      publicVerifyCta: string;
      qrNotice: string;
    };
  };
  bottomCta: {
    title: string;
    description: string;
    button: string;
    secondary: string;
  };
}

export const ARBITRATION_CASE_COPY: Record<Locale, ArbitrationCaseCopy> = {
  tr: {
    metaTitle: "85.000 TL Eser Sözleşmesi & Haksız Fesih Davası — Dijital Mahkeme Duruşması",
    metaDescription:
      "66,5 saatlik mühendislik mesaisi, 33 Git commit'i ve PayTR/BizimHesap entegrasyonunda haksız fesih ve 'haraç' iftirasının TBK m. 484/481 ve HMK m. 193 ile nasıl çürütüldüğünü adli duruşma salonunda inceleyin.",
    courtHeader: {
      institution: "T.C. BAĞIMSIZ DİJİTAL TAHKİM & BİLİŞİM HAKEMLİĞİ",
      chamber: "3. Ticaret ve Bilişim Uyuşmazlıkları Hakem Heyeti",
      caseNo: "Esas No: 2026/85000-KUYUMCU",
      docketRef: "LCX-2026-85000-KUYUMCU",
      sessionBadge: "GERÇEK HAYAT DOSYASI REKONSTRÜKSİYONU · 85.000 TL",
      amount: "85.000 ₺",
      amountLabel: "Uyuşmazlık ve Hüküm Bedeli",
      decisionDate: "06 Ekim 2026",
      statusBadge: "HÜKÜM KESİNLEŞTİ (HMK m. 193)",
    },
    hero: {
      badge: "Kurucunun Gerçek Vakası · 66,5 Saatlik Emeğin Haksız Feshi",
      title: "85.000 TL Altın & Döviz E-Ticaret Sözleşmesi: Haksız Fesih ve İftiraya Karşı Hukuk Kalkanı",
      subtitle:
        "Lancerix henüz kurulmamışken Muhammed Samed Çoban'ın bizzat yaşadığı ve bu platformu kurmasına yol açan gerçek vaka: Canlı altın/döviz kurları, PayTR sanal POS, BizimHesap API ve MASAK uyumlu e-ticaret altyapısı ile mobil uygulama geliştirildi. 22 gün boyunca 66,5 saatlik aktif mühendislik mesaisi (33 Git commit'i, 130 dosya) harcandı. Sistem demosu onaylanıp 'çalışman güzel, emek vermişsin' denildikten sonra, ödeme günü gelince işveren hiçbir teknik arıza göstermeksizin haksız fesih bildirdi; ardından 'Dürüst değilsin' ve 'benden haraç mı istiyorsun' diyerek hakaret ve iftirada bulundu. TBK m. 484/481 ve WhatsApp yazılı ikrarı ile hak nasıl arandı? Adım adım duruşma salonunda inceleyin.",
      storyCta: "Kurucunun Hikayesini Oku",
      trialCta: "Duruşmayı Başlat (Tokmak Vur)",
    },
    parties: {
      title: "Duruşma Tarafları ve İddiaları",
      subtitle: "6100 sayılı Hukuk Muhakemeleri Kanunu ve Türk Borçlar Kanunu kapsamında taraf beyanları",
      claimant: {
        role: "İtiraz Eden (İşveren)",
        name: "İş Sahibi M.N. (Mücevherat & E-Ticaret Girişimcisi)",
        title: "E-Ticaret & Altın Ticareti Girişimi",
        representative: "M.N. (Şirket Sahibi)",
        avatar: "🏛️",
        claimSummary:
          "\"Gösterdiğiniz çalışma son derece yetersiz, ayıplı ve kullanılamaz durumdadır. Süreç tarafımdan haklı olarak sonlandırılmıştır. Dürüst değilsin! Hukuki sürece gidersen de benden haraç mı istiyorsun? Hiçbir ödeme yapmıyorum, sözleşmeyi tek taraflı feshediyorum.\"",
        demands: "Sözleşmenin tek taraflı feshi, 85.000 TL hakedişin reddi, yazılımcının hak talebinin engellenmesi.",
      },
      respondent: {
        role: "Hakediş Sahibi (Yazılımcı / Kurucu)",
        name: "Muhammed Samed Çoban (Lancerix Kurucusu & Kıdemli Sistem Mimarı)",
        title: "Kıdemli Fullstack & FinTech Entegrasyon Mimarı",
        representative: "Kendisi Asil Olarak (Lancerix Protokolünü Doğuran Savunma)",
        avatar: "💻",
        claimSummary:
          "\"22 gün boyunca 66,5 saat aktif geliştirme, 33 zaman damgalı Git commit'i ve 130 dosya ile PayTR, BizimHesap API ve canlı kur motoru eksiksiz teslim edilmiştir. İşveren demoyu 'çalışman güzel, emek vermişsin' diyerek onaylamış, ödeme günü ise soyut bahanelerle haksız fesih bildirmiştir. WhatsApp mesajındaki beyanlar iş ilişkisini ve eseri gayrikabili rücu ikrar etmektedir. TBK m. 484 ve 481 gereğince 85.000 TL asıl alacağın tahsili, TCK 125 ve 267 uyarınca suç duyurusu hakkımız saklıdır.\"",
        demands: "85.000 TL asıl hakediş bedelinin tahsili, TCK 125/267 suç unsurlarının tespiti ve delil tespiti.",
      },
      tribunal: {
        name: "Lancerix Bilişim Tahkim Kurulu",
        title: "Kriptografik Adli Bilişim & Hukuk Heyeti",
        role: "Bağımsız Hakem & Bilirkişi",
        authority: "HMK m. 193 Münhasır Delil Sözleşmesi Uyarınca Bağlayıcı",
      },
    },
    story: {
      title: "Gerçek Bir Freelance Krizinin Anatomisi",
      subtitle: "Sözlü anlaşmadan 66,5 saatlik kod mesaisine, WhatsApp ikrarından iftira SMS'ine uzanan gerçek kronoloji",
      chapters: [
        {
          index: "01",
          day: "1. Gün",
          title: "Fiili Başlangıç & Hosting/Alan Adı Devri",
          date: "14 Eylül 2026 · 09:00",
          summary: "Hosting ve alan adı şifreleri yazılımcıya devredildi, üçüncü taraf entegrasyon talimatları verildi.",
          detail:
            "İş sahibi M.N., canlı altın/döviz kurları üzerinden işlem yapan, PayTR sanal POS, BizimHesap API ve MASAK regülasyonlarına uyumlu e-ticaret altyapısı ve mobil uygulama için yazılımcıyla anlaştı. Cpanel/hosting erişimlerini devretti, kargo ve grafik tasarım koordinasyonu talimatları vererek iş ilişkisini fiilen başlattı.",
          badge: "TBK m. 470 Fiili Akid",
          badgeColor: "amber",
          technicalArtifact: {
            label: "Fiili Başlangıç Delili",
            value: "Hosting Devri & BizimHesap API Entegrasyon Talimatı",
          },
        },
        {
          index: "02",
          day: "2-22. Gün",
          title: "22 Gün, 66,5 Saat Kodlama & 33 Git Commit'i",
          date: "15 Eylül - 06 Ekim 2026",
          summary: "Git sürüm kontrolünde 33 zaman damgalı commit ve 130 dosya üretildi, yüz yüze toplantılar yapıldı.",
          detail:
            "Yazılımcı 22 gün boyunca 66,5 saatlik aktif kod geliştirme mesaisi harcadı. 130 dosyadan oluşan sistem mimarisi, 33 zaman damgalı Git commit'i ile kütüğe bağlandı. 7,5 saatlik seyahat ve yüz yüze toplantılarla PayTR, BizimHesap ve kur motoru staging ortamında başarıyla ayağa kaldırıldı.",
          badge: "66,5 Saat · 33 Commit",
          badgeColor: "indigo",
          technicalArtifact: {
            label: "Git Sürüm Kontrol Kütüğü",
            value: "33 Zaman Damgalı Commit · 130 Kaynak Dosya",
          },
        },
        {
          index: "03",
          day: "22. Gün",
          title: "Canlı Demo Onayı: 'Çalışman Güzel, Emek Vermişsin'",
          date: "06 Ekim 2026 · 14:30",
          summary: "Sistem demosu sunuldu, arayüz onayları alındı ve 85.000 TL IBAN bilgisi iletildi.",
          detail:
            "Canlı sistem demosu işverene sunuldu. İşveren M.N. 'çalışman güzel, emek vermişsin' diyerek arayüz onaylarını verdi. Revize proje bedeli olan 85.000 TL ve banka IBAN bilgileri işverene yazılı olarak iletildi.",
          badge: "Arayüz Onayı Alındı",
          badgeColor: "emerald",
          technicalArtifact: {
            label: "Hak Ediş Bildirimi",
            value: "85.000 TL Revize Bedel & IBAN İletildi",
          },
        },
        {
          index: "04",
          day: "Ödeme Günü",
          title: "Haksız Fesih, WhatsApp İkrarı & Hakaret ('Dürüst Değilsin')",
          date: "14 Ekim 2026 · 10:15",
          summary: "İşveren hiçbir teknik arıza bildirmeden fesihe kalkıştı; WhatsApp mesajıyla işi ikrar etti.",
          detail:
            "Ödeme günü geldiğinde işveren 'Gösterdiğiniz çalışma son derece yetersiz, ayıplı ve kullanılamaz durumdadır... süreç tarafımdan haklı olarak sonlandırılmıştır. Dürüst değilsin!' mesajı attı. Hiçbir teknik rapor sunmaksızın yapılan bu fesih, aynı zamanda aralarındaki iş ilişkisini ve eserin varlığını gayrikabili rücu ikrar etti.",
          badge: "Yazılı İkrar & Haksız Fesih",
          badgeColor: "rose",
          technicalArtifact: {
            label: "WhatsApp İkrar Kaydı",
            value: "\"Çalışma ayıplı... süreci sonlandırdım\" (İş ilişkisi ve teslim ikrarı)",
          },
        },
        {
          index: "05",
          day: "Hüküm Günü",
          title: "SMS İftirası ('Haraç'), TBK 484/481 ve Lancerix'in Doğuşu",
          date: "14 Ekim 2026 · 14:00",
          summary: "Hukuki hak arayışı 'haraç' denilerek iftiraya uğradı; TBK 484 ile hak kazanıldı ve Lancerix kuruldu.",
          detail:
            "Yasal hak talep edildiğinde işveren GSM üzerinden 'Benden haraç mı istiyorsun' diyerek ağır hakaret ve TCK 267 iftira suçunu işledi. TBK m. 484 (haksız fesih tazminatı) ve TBK m. 481 gereğince 85.000 TL+ asıl alacağın tahsili sağlandı. Yaşanan bu ağır hak gasbı, 'Yazılımcı emeği bir daha asla tek taraflı inkâr edilemesin' denilerek Lancerix'i doğurdu.",
          badge: "Lancerix'i Doğuran Yangın",
          badgeColor: "cyan",
          technicalArtifact: {
            label: "Hukuki Hüküm & İlke",
            value: "TBK m. 484 Haksız Fesih Tazminatı · TCK 125/267 Delil Dosyası",
          },
        },
      ],
    },
    courtroom: {
      title: "İnteraktif Tahkim Mahkemesi Duruşma Salonu",
      subtitle:
        "Hakim tokmağına vurun, zabıt katibinin loglarını inceleyin, 33 Git commit'i ve WhatsApp ikrar kütüğünü probe edin ve işverenin itirazlarını karara bağlayın.",
      gavelPrompt: "Duruşmayı Başlatmak ve Zabıt Katibini Açmak İçin Tokmağa Vurun",
      gavelStrikeLabel: "HAKİM TOKMAĞINI VUR (DURUŞMAYI AÇ)",
      gavelAudioNotice: "Tokmak sesi Web Audio API ile canlı sentezlenir.",
      stenographerTitle: "Mahkeme Zabıt Katibi Canlı Daktilo Akışı",
      stenographerLive: "CANLI ZABIT TUTULUYOR",
      tabs: {
        phase1: "1. İddianame & Savunma",
        phase2: "2. Adli Bilişim & Deliller",
        phase3: "3. Çapraz Sorgu & İtiraz",
        phase4: "4. Gerekçeli Mahkeme İlamı",
      },
      phase1: {
        title: "Aşama 1: Duruşmanın Açılışı ve Taraf İddiaları",
        description:
          "Mahkeme heyeti, taraflar arasındaki sözlü eser sözleşmesini, fiili iş ilişkisini ve karşılıklı beyanları zapta geçirdi.",
        claimantHeader: "Davacı / İtiraz Eden İşveren Beyanı:",
        respondentHeader: "Davalı / Hakediş Sahibi Yazılımcı Savunması:",
        contractDigestTitle: "Dava Konusu Eser Sözleşmesi Özeti (HMK m. 193 Delil Kaydı):",
        contractDigestItems: [
          { label: "Dosya / Dava Referansı", value: "LCX-2026-85000-KUYUMCU" },
          { label: "Talep Edilen Asıl Alacak", value: "85.000 TL (Seksenbeş Bin Türk Lirası)" },
          { label: "İşin Kapsamı", value: "Canlı Kur Motoru, PayTR Sanal POS, BizimHesap API & MASAK Uyum" },
          { label: "Fiili Mühendislik Mesaisi", value: "66,5 Saat Aktif Geliştirme · 7,5 Saat Seyahat / Toplantı" },
          { label: "Git Sürüm Kütüğü", value: "33 Zaman Damgalı Commit · 130 Kaynak Kod Dosyası" },
          { label: "Hukuki Dayanak", value: "TBK m. 484 (Haksız Fesih) & TBK m. 481 (Rayiç Bedel) & TBK m. 477" },
        ],
      },
      phase2: {
        title: "Aşama 2: Adli Bilişim Masası & Canlı Kanıt İncelemesi",
        description:
          "Mahkeme heyeti, yazılımcının ürettiği 33 Git commit'ini, canlı staging sistemini ve WhatsApp yazılı ikrar kütüğünü inceler.",
        probeTitle: "ProofGuard Canlı Adli Telemetri & Kod Prober'ı",
        probeStatusReady: "Adli probe hazır · Canlı ping ve commit doğrulaması yapabilirsiniz",
        probeStatusRunning: "Staging host ve Git ağacı problanıyor... 33 commit ve 130 dosya doğrulanıyor...",
        probeStatusSuccess: "Adli Doğrulama Tamam: 66,5 Saatlik Kod Mesaisi ve Canlı Sistem %100 Doğrulandı!",
        runProbeButton: "Canlı Sistemi ve Kod Kütüğünü Probe Et (Ping, TLS & Git Hash)",
        evidences: [
          {
            id: "ev1",
            code: "DELİL-A",
            title: "Git Sürüm Kontrol Kütüğü (33 Commit · 130 Dosya)",
            category: "Kriptografik Sürüm Kütüğü",
            status: "VERIFIED",
            legalCitation: "HMK m. 199 Elektronik Belge",
            summary:
              "Yazılımcının 22 gün boyunca 66,5 saat aktif geliştirme mesaisi harcadığı, PayTR ve BizimHesap API kodlarının 33 zaman damgalı commit ile depoya işlendiği sabittir.",
            technicalData: {
              "Commit Sayısı": "33 Zaman Damgalı Commit",
              "Değiştirilen Dosya": "130 Dosya",
              "Aktif Mesai": "66,5 Saat Mühendislik",
              "Entegrasyonlar": "PayTR, BizimHesap, MASAK",
            },
          },
          {
            id: "ev2",
            code: "DELİL-B",
            title: "WhatsApp Yazılı İkrar ve Haksız Fesih Mesajı",
            category: "Yazılı İkrar Delili",
            status: "LEGAL_PROOF",
            legalCitation: "HMK m. 188 İkrar & TBK m. 484",
            summary:
              "İşverenin 'Gösterdiğiniz çalışma son derece yetersiz, ayıplı... tarafımdan sonlandırılmıştır' mesajı, iş ilişkisini ve eserin meydana getirildiğini gayrikabili rücu ikrar etmektedir.",
            technicalData: {
              "Mesaj Tarihi": "14 Ekim 2026",
              "İkrar Edilen Husus": "İş İlişkisi & Eserin Teslimi",
              "Teknik Rapor Durumu": "Sıfır Arıza/Hata Kaydı",
              "Hüküm": "TBK 484 Haksız Fesih İkrarı",
            },
          },
          {
            id: "ev3",
            code: "DELİL-C",
            title: "GSM SMS Ağır Suç İsnadı ve İftira Kütüğü ('Haraç')",
            category: "Cezai Delil Kütüğü",
            status: "VERIFIED",
            legalCitation: "TCK m. 125 Hakaret & TCK m. 267 İftira",
            summary:
              "Meşru emek bedeli talebine karşı işverenin GSM üzerinden 'benden haraç mı istiyorsun' diyerek yağma suç isnadında bulunduğu ve 'dürüst değilsin' diyerek hakaret ettiği tespit edilmiştir.",
            technicalData: {
              "İletişim Kanalı": "GSM / SMS",
              "Suç İsnadı": "TCK m. 148 Yağma İsnadı ('Haraç')",
              "Hakaret Unsurları": "TCK m. 125 ('Dürüst Değilsin')",
              "Tazminat Niteliği": "Maddi & Manevi Tazminat Hakkı",
            },
          },
        ],
      },
      phase3: {
        title: "Aşama 3: Çapraz Sorgu & İtiraz Simülatörü",
        description:
          "İşverenin öne sürdüğü haksız fesih ve inkâr gerekçelerini mahkeme heyetine sunun. Mahkemenin gerekçeli ret kararını canlı izleyin.",
        selectPrompt: "İşverenin Mahkemeye Sunduğu İtirazı Seçin:",
        objections: [
          {
            id: "obj1",
            objectionTitle: "İtiraz 1: \"Gösterdiğiniz çalışma son derece yetersiz, ayıplı ve kullanılamaz durumdadır!\"",
            employerArgument:
              "\"Çalışma son derece yetersiz, ayıplı ve kullanılamaz durumdadır. Süreç tarafımdan haklı olarak sonlandırılmıştır. Faturayı ödemiyorum.\"",
            courtRuling: "REJECTED",
            rulingTitle: "HAKİM KARARI: İTİRAZ REDDEDİLDİ · YAZILI İKRAR TESPİTİ",
            rulingReasoning:
              "İşverenin WhatsApp mesajındaki bu beyanı; taraflar arasında akdi ilişkinin kurulduğunu, eserin meydana getirildiğini ve tek taraflı feshedildiğini HMK m. 188 kapsamında gayrikabili rücu ikrar niteliğindedir. İşveren hiçbir somut teknik arıza, hata kütüğü veya bilirkişi raporu sunamamıştır. Soyut 'yetersiz' iddiası TBK m. 474 ve 484 karşısında hükümsüzdür.",
            legalBasis: "TBK m. 484 / HMK m. 188 (İkrar)",
            evidenceRef: "DELİL-B WhatsApp İkrar Kütüğü & 33 Git Commit'i",
          },
          {
            id: "obj2",
            objectionTitle: "İtiraz 2: \"Hukuki yola başvurursan benden haraç mı istiyorsun?\"",
            employerArgument:
              "\"Hak edişini talep eden yazılımcıya GSM üzerinden 'Benden haraç mı istiyorsun?' diyerek yağma/gasp suçu isnadı ve 'Dürüst değilsin!' hakareti.\"",
            courtRuling: "UNSUBSTANTIATED",
            rulingTitle: "HAKİM KARARI: AĞIR SUÇ İSNADI VE İFTİRA REDDEDİLDİ",
            rulingReasoning:
              "66,5 saatlik fiili mühendislik mesaisi, 130 kaynak kod dosyası ve onaylanan demo için talep edilen meşru hak edişin 'haraç' olarak nitelendirilmesi, TCK m. 267 (İftira) ve TCK m. 125 (Hakaret) suç unsurlarını oluşturmaktadır. Meşru hak arama hürriyetine suç yaftası yapıştırılamaz. İşverenin bu savunması haksız ve dayanaksızdır.",
            legalBasis: "TCK m. 267 / TCK m. 125 / TMK m. 24",
            evidenceRef: "DELİL-C GSM SMS Metin Kütüğü & Zaman Damgası",
          },
          {
            id: "obj3",
            objectionTitle: "İtiraz 3: \"Sözleşme yazılı yapılmadı, sadece sözlü konuşmuştuk!\"",
            employerArgument:
              "\"Ortada noter onaylı veya kaşeli yazılı sözleşme yoktur. Sözlü anlaşma bağlayıcı değildir.\"",
            courtRuling: "TIME_BARRED",
            rulingTitle: "HAKİM KARARI: HUKUKEN GEÇERSİZ SAVUNMA · SÖZLÜ AKİD TAM İFA EDİLMİŞTİR",
            rulingReasoning:
              "6098 sayılı TBK m. 470 uyarınca eser sözleşmeleri hiçbir yazılı şekil şartına tabi değildir. Hosting ve alan adı şifrelerinin devredilmesi, BizimHesap API ve PayTR talimatları verilmesi, Git sürüm kütüğündeki 33 commit ve WhatsApp'taki arayüz onayları akdin varlığını ve fiilen ifa edildiğini kesin olarak kanıtlar. TBK m. 484 uyarınca işveren fesih tazminatından kaçamaz.",
            legalBasis: "TBK m. 470 / TBK m. 484 / HMK m. 199",
            evidenceRef: "DELİL-A Hosting Devir Kütüğü & Git Zaman Damgaları",
          },
        ],
      },
      phase4: {
        title: "Aşama 4: Gerekçeli Mahkeme İlamı & Kesin Hüküm",
        description:
          "Mahkeme heyeti tüm delilleri, Git sürüm kütüklerini, WhatsApp yazılı ikrarını ve TBK m. 484/481 hükümlerini değerlendirerek nihai ilamı vermiştir.",
        decreeHeader: "TÜRK MİLLETİ ADINA",
        decreeSubheader: "DİJİTAL TAHKİM VE BİLİŞİM HAKEM HEYETİ İLAMI",
        decreeNumber: "Karar No: 2026/85000-K · Esas No: 2026/85000-KUYUMCU",
        verdictRulingTitle: "HÜKÜM:",
        verdictItems: [
          "1. Davacı işverenin tek taraflı haksız fesih girişiminin ve borcu inkâr savunmasının KESİN OLARAK REDDİNE,",
          "2. Davalı yazılımcının 22 gün, 66,5 saat mesai ve 33 Git commit'i ile taahhüt edilen altyapıyı eksiksiz ifa ettiğinin TESPİTİNE,",
          "3. İşverenin WhatsApp beyanının akdi ilişkiyi ve eserin teslimini gayrikabili rücu İKRAR ETTİĞİNİN TESPİTİNE,",
          "4. TBK m. 484 ve m. 481 gereğince 85.000 TL (Seksenbeş Bin Türk Lirası) hakediş bedelinin davalı yazılımcıya DERHAL VE DEF'ATEN ÖDENMESİNE,",
          "5. İşverenin 'haraç' ve 'dürüst değilsin' ifadeleri nedeniyle davalı yazılımcının TCK 125 (Hakaret), TCK 267 (İftira) ve manevi tazminat haklarının SAKLI TUTULMASINA,",
        ],
        judicialReasoningTitle: "Gerekçeli Hukuki Görüş:",
        judicialReasoning:
          "Yazılım geliştirme sözleşmeleri Türk Borçlar Kanunu kapsamında 'Eser Sözleşmesi' niteliğindedir (TBK m. 470). İş sahibi eserin tamamlanmasından önce veya tesliminde sözleşmeyi feshederse, TBK m. 484 gereği yapılan kısmın bedelini ödemek ve yüklenicinin uğradığı tüm zararı gidermek zorundadır. Git sürüm kütüğündeki 33 commit ve WhatsApp ikrarı ifanın somut delilidir. Meşru hak arayışına 'haraç' demek iftira suçu teşkil eder.",
        signatureTitle: "Hakem Heyeti & Zabıt Kâtibi İmzaları",
        signatureClerk: "Zabıt Kâtibi (Adli Bilişim Sistem Logu)",
        signaturePresident: "Hakem Heyeti Başkanı (Teknik Bilirkişi)",
        sha256Seal: "TBK 484 Karar Parmak İzi: 9f2c41ab7e0d5386c1b4a9f70e2d8c35b6a147f9e0c283d5a6b7c8d9e0f1a2b3",
        downloadPdfCta: "Resmi Mahkeme & Bilirkişi İlamını İndir (PDF)",
        publicVerifyCta: "Kamu Doğrulama Sayfasını Aç",
        qrNotice: "PDF üzerinde mahkeme heyetince onaylı dinamik karekod ve adli mühür yer almaktadır.",
      },
    },
    bottomCta: {
      title: "Senin de 50.000 TL - 500.000 TL Arası Teslimatın Askıda Kalmasın",
      description:
        "Projenin başında kriterlerini koda bağla. ProofGuard canlı teslimat kanıtı ve TBK 477 korumasıyla emeğini güvence altına al.",
      button: "Tahkim Korumalı Sözleşme Başlat",
      secondary: "Güven Mimarisini İncele",
    },
  },
  en: {
    metaTitle: "85,000 ₺ Contract for Work & Wrongful Termination Case — Digital Courtroom Trial",
    metaDescription:
      "Explore how 66.5 hours of engineering, 33 Git commits, PayTR/BizimHesap integrations, wrongful termination, and false 'extortion' accusations were adjudicated under TBK Art. 484/481 and HMK Art. 193 in this forensic digital trial.",
    courtHeader: {
      institution: "DIGITAL ARBITRATION & INDEPENDENT FORENSIC BENCH",
      chamber: "3rd Commercial & Software Disputes Arbitral Tribunal",
      caseNo: "Docket No: 2026/85000-JEWELRY",
      docketRef: "LCX-2026-85000-KUYUMCU",
      sessionBadge: "REAL-WORLD DISPUTE RECONSTRUCTION · 85,000 ₺",
      amount: "85,000 ₺",
      amountLabel: "Disputed Milestone & Award Value",
      decisionDate: "October 06, 2026",
      statusBadge: "AWARD ENFORCED (Art. 193 CPC)",
    },
    hero: {
      badge: "Founder's Real Dispute · 66.5 Hours of Labor Wrongfully Terminated",
      title: "85,000 ₺ Gold & FX E-Commerce Contract: Legal Shield Against Bad-Faith Cancellation & Slander",
      subtitle:
        "The authentic dispute lived personally by Muhammed Samed Çoban before Lancerix existed, which catalyzed the founding of this platform: An e-commerce system and mobile app operating on live gold/FX rates, integrated with PayTR virtual POS, BizimHesap API, and MASAK AML regulations. Over 22 days, 66.5 hours of active engineering (33 timestamped Git commits, 130 files) were delivered. Following an approved live demo where the employer stated 'your work is great, you put in real effort', payment day arrived and the client issued a unilateral cancellation without any technical defect logs, subsequently defaming the developer as 'not honest' and accusing legitimate fee collection of being 'extortion money'. Discover how justice was pursued under TBK Art. 484/481 and written admissions on WhatsApp.",
      storyCta: "Read the Founder's Story",
      trialCta: "Start Tribunal Session (Strike Gavel)",
    },
    parties: {
      title: "Tribunal Parties & Claims",
      subtitle: "Formal pleadings under the Code of Obligations and Civil Procedure Code",
      claimant: {
        role: "Claimant / Objecting Employer",
        name: "Business Owner M.N. (Jewelry & E-Commerce Venture)",
        title: "E-Commerce & Precious Metals Venture",
        representative: "M.N. (Business Owner)",
        avatar: "🏛️",
        claimSummary:
          "\"The work you showed is completely inadequate, defective, and unusable. The process has been rightfully terminated by me. You are not honest! If you seek legal recourse, are you trying to extort protection money from me? I am making zero payments and unilaterally terminating the contract.\"",
        demands: "Unilateral contract cancellation, rejection of the 85,000 ₺ milestone, obstruction of engineer's claims.",
      },
      respondent: {
        role: "Respondent / Lead Engineer & Founder",
        name: "Muhammed Samed Çoban (Founder of Lancerix & Senior Systems Architect)",
        title: "Senior Fullstack & FinTech Integration Architect",
        representative: "Self-Represented (The Defense That Sparked the Lancerix Protocol)",
        avatar: "💻",
        claimSummary:
          "\"Over 22 days, 66.5 hours of active development, 33 timestamped Git commits, and 130 source files delivering PayTR, BizimHesap API, and the live FX rate engine were completed and handed over. The employer approved the demo stating 'your work is great, you put in real effort', yet on payout day gave wrongful termination on baseless excuses. WhatsApp messages irrevocably admit the business relationship and deliverable under HMK Art. 188. Under TBK Art. 484 and 481, full 85,000 ₺ base compensation is owed, with criminal complaint rights reserved under TCK 125 and 267.\"",
        demands: "Recovery of 85,000 ₺ base fee, evidentiary determination of TCK 125/267 criminal elements.",
      },
      tribunal: {
        name: "Lancerix Software Arbitral Bench",
        title: "Cryptographic Computer Forensics & Arbitral Tribunal",
        role: "Independent Arbitrator & Expert Witness",
        authority: "Binding Exclusive Evidence Agreement under Art. 193 CPC",
      },
    },
    story: {
      title: "The Anatomy of a Real Freelance Crisis",
      subtitle: "From oral agreement to 66.5 hours of coding, WhatsApp admissions, and SMS slander",
      chapters: [
        {
          index: "01",
          day: "Day 1",
          title: "De Facto Formation & Hosting/Domain Handover",
          date: "Sep 14, 2026 · 09:00",
          summary: "Hosting and domain credentials transferred to developer; third-party integration orders issued.",
          detail:
            "Business owner M.N. engaged the developer to build a real-time gold/FX pricing e-commerce platform and mobile app compliant with MASAK regulations, integrated with PayTR virtual POS and BizimHesap API. The employer handed over cPanel/hosting access and directly instructed third-party coordination (BizimHesap API, logistics, graphic designer), establishing a de facto contract under TBK Art. 470.",
          badge: "TBK Art. 470 De Facto Contract",
          badgeColor: "amber",
          technicalArtifact: {
            label: "De Facto Inception Proof",
            value: "Hosting Handover & BizimHesap API Direct Instructions",
          },
        },
        {
          index: "02",
          day: "Days 2-22",
          title: "22 Days, 66.5 Coding Hours & 33 Git Commits",
          date: "Sep 15 - Oct 06, 2026",
          summary: "33 timestamped Git commits and 130 files produced; face-to-face working meetings conducted.",
          detail:
            "The engineer logged 66.5 hours of active code development across 22 days. An architecture of 130 files was cataloged across 33 timestamped Git commits. 7.5 hours of travel and face-to-face meetings successfully brought PayTR, BizimHesap, and the live FX calculation engine live on staging.",
          badge: "66.5 Hours · 33 Commits",
          badgeColor: "indigo",
          technicalArtifact: {
            label: "Git Version Control Ledger",
            value: "33 Timestamped Commits · 130 Source Files",
          },
        },
        {
          index: "03",
          day: "Day 22",
          title: "Live Demo Approval: 'Your Work Is Great, You Put In Real Effort'",
          date: "Oct 06, 2026 · 14:30",
          summary: "Live system demo presented, UI approved, and 85,000 ₺ IBAN invoice details submitted.",
          detail:
            "A live system demonstration was conducted for the employer. Business owner M.N. gave UI approvals stating 'your work is great, you put in real effort'. The revised project total of 85,000 ₺ along with bank IBAN details were formally transmitted in writing.",
          badge: "UI Approved by Employer",
          badgeColor: "emerald",
          technicalArtifact: {
            label: "Milestone Claim Transmitted",
            value: "85,000 ₺ Revised Fee & Bank IBAN Transmitted",
          },
        },
        {
          index: "04",
          day: "Payout Day",
          title: "Wrongful Termination, WhatsApp Admission & Insult ('Not Honest')",
          date: "Oct 14, 2026 · 10:15",
          summary: "Employer attempted cancellation without technical bug reports; WhatsApp message admitted the deliverable.",
          detail:
            "When payout day arrived, the employer sent a defensive message: 'The work you showed is completely inadequate, defective, and unusable... The process has been rightfully terminated by me. You are not honest!' Sent without any technical audit, error ticket, or expert findings, this message served as an irrevocable written admission of the contract and deliverable under HMK Art. 188.",
          badge: "Written Admission & Bad-Faith Breach",
          badgeColor: "rose",
          technicalArtifact: {
            label: "WhatsApp Admission Record",
            value: "\"Work is defective... I ended the process\" (Irrevocable admission of contract)",
          },
        },
        {
          index: "05",
          day: "Verdict Day",
          title: "SMS Slander ('Extortion'), TBK 484/481 & The Birth of Lancerix",
          date: "Oct 14, 2026 · 14:00",
          summary: "Legitimate fee claim branded as 'extortion'; TBK 484 secured the claim and sparked Lancerix.",
          detail:
            "When legal rights were asserted, the employer texted over GSM: 'Are you trying to extort protection money from me?', committing severe defamation and criminal slander under TCK Art. 267. Under TBK Art. 484 (wrongful cancellation compensation) and TBK Art. 481, recovery of the 85,000 ₺+ base claim was enforced. This severe injustice inspired the founding principle: 'Engineering labor must never again be unilaterally denied' — giving birth to Lancerix.",
          badge: "The Fire That Built Lancerix",
          badgeColor: "cyan",
          technicalArtifact: {
            label: "Legal Decree & Principle",
            value: "TBK Art. 484 Wrongful Breach Compensation · TCK 125/267 Criminal File",
          },
        },
      ],
    },
    courtroom: {
      title: "Interactive Arbitral Courtroom & Hearing Room",
      subtitle:
        "Strike the gavel, review stenographer transcripts, probe 33 Git commits and WhatsApp admission ledgers, and adjudicate employer objections.",
      gavelPrompt: "Click to Strike the Judicial Gavel & Open the Hearing",
      gavelStrikeLabel: "STRIKE JUDICIAL GAVEL (OPEN HEARING)",
      gavelAudioNotice: "Gavel strike synthesized live using Web Audio API.",
      stenographerTitle: "Court Stenographer Live Transcript Feed",
      stenographerLive: "LIVE COURT RECORDING IN PROGRESS",
      tabs: {
        phase1: "1. Pleadings & Claims",
        phase2: "2. Forensic Evidence Bench",
        phase3: "3. Cross-Examination",
        phase4: "4. Enforceable Arbitral Award",
      },
      phase1: {
        title: "Phase 1: Opening of Trial & Pleadings",
        description:
          "The arbitral bench places the oral contract for work, de facto business relationship, and mutual statements on the official docket.",
        claimantHeader: "Claimant / Objecting Employer Pleading:",
        respondentHeader: "Respondent / Lead Engineer Defense:",
        contractDigestTitle: "Contract Digest & Admissible Evidence Agreement (HMK Art. 193):",
        contractDigestItems: [
          { label: "Dossier Reference", value: "LCX-2026-85000-KUYUMCU" },
          { label: "Claimed Principal Fee", value: "85,000 ₺ (Eighty-Five Thousand Turkish Liras)" },
          { label: "Scope of Deliverable", value: "Live FX Engine, PayTR Virtual POS, BizimHesap API & MASAK AML" },
          { label: "Engineering Workload", value: "66.5 Hours Active Coding · 7.5 Hours Travel / Meetings" },
          { label: "Git Version Ledger", value: "33 Timestamped Commits · 130 Source Files" },
          { label: "Statutory Legal Basis", value: "TBK Art. 484 (Wrongful Breach), TBK Art. 481 & TBK Art. 477" },
        ],
      },
      phase2: {
        title: "Phase 2: Forensic Evidence Bench & Live Probe Examination",
        description:
          "The arbitral bench reviews the 33 Git commits, the live staging system, and the WhatsApp written admission ledger.",
        probeTitle: "ProofGuard Live Forensic Telemetry & Git Prober",
        probeStatusReady: "Forensic probe standby · Click to verify live staging & Git commits",
        probeStatusRunning: "Probing staging endpoint & Git commit tree... Verifying 33 commits and 130 files...",
        probeStatusSuccess: "Forensic Audit Verified: 66.5 Hours of Engineering and Staging 100% Confirmed!",
        runProbeButton: "Probe Live System & Code Ledger (Ping, TLS & Git Hash)",
        evidences: [
          {
            id: "ev1",
            code: "EXHIBIT-A",
            title: "Git Version Control Audit Trail (33 Commits · 130 Files)",
            category: "Cryptographic Version Ledger",
            status: "VERIFIED",
            legalCitation: "HMK Art. 199 Electronic Record",
            summary:
              "It is conclusively proven that the engineer logged 66.5 hours of active development over 22 days, with PayTR and BizimHesap API integrations logged in 33 timestamped commits.",
            technicalData: {
              "Commit Count": "33 Timestamped Commits",
              "Files Modified": "130 Source Files",
              "Active Labor": "66.5 Engineering Hours",
              "Integrations": "PayTR, BizimHesap, MASAK AML",
            },
          },
          {
            id: "ev2",
            code: "EXHIBIT-B",
            title: "WhatsApp Written Admission & Wrongful Termination Record",
            category: "Written Admission Evidence",
            status: "LEGAL_PROOF",
            legalCitation: "HMK Art. 188 Admission & TBK Art. 484",
            summary:
              "Employer's statement 'The work you showed is completely inadequate, defective... terminated by me' irrevocably admits the contract and delivery of work under HMK Art. 188.",
            technicalData: {
              "Message Date": "October 14, 2026",
              "Admitted Facts": "Business Relation & Delivery",
              "Technical Report": "Zero Bug Reports Submitted",
              "Legal Effect": "TBK Art. 484 Wrongful Breach Admission",
            },
          },
          {
            id: "ev3",
            code: "EXHIBIT-C",
            title: "GSM SMS False Criminal Accusation & Slander Ledger ('Extortion')",
            category: "Criminal Evidence Log",
            status: "VERIFIED",
            legalCitation: "TCK Art. 125 Defamation & TCK Art. 267 Slander",
            summary:
              "In response to a legitimate compensation claim, the employer accused the engineer of extortion ('Are you asking for protection money from me?') and defamed them ('You are not honest').",
            technicalData: {
              "Channel": "GSM / SMS",
              "False Accusation": "TCK Art. 148 Extortion ('Haraç')",
              "Defamation Element": "TCK Art. 125 ('Not Honest')",
              "Liability": "Civil & Criminal Damages Liability",
            },
          },
        ],
      },
      phase3: {
        title: "Phase 3: Cross-Examination & Objection Simulator",
        description:
          "Submit each of the employer's defenses to the tribunal. Observe the court's justified rejections in real time.",
        selectPrompt: "Select Employer Objection to Preside Over:",
        objections: [
          {
            id: "obj1",
            objectionTitle: "Objection 1: \"The work you showed is completely inadequate, defective, and unusable!\"",
            employerArgument:
              "\"The work is completely inadequate, defective, and unusable. The process has been rightfully terminated by me. I will not pay the invoice.\"",
            courtRuling: "REJECTED",
            rulingTitle: "BENCH RULING: OBJECTION DISMISSED · WRITTEN ADMISSION ESTABLISHED",
            rulingReasoning:
              "The employer's WhatsApp statement constitutes an irrevocable written admission of the contractual relation, delivery, and unilateral termination under HMK Art. 188. The employer failed to produce any objective error logs, defect tickets, or expert reports. Abstract assertions of 'inadequacy' are void against TBK Art. 474 and 484.",
            legalBasis: "TBK Art. 484 / HMK Art. 188 (Admission)",
            evidenceRef: "EXHIBIT-B WhatsApp Admission Ledger & 33 Git Commits",
          },
          {
            id: "obj2",
            objectionTitle: "Objection 2: \"If you seek legal recourse, are you trying to extort money from me?\"",
            employerArgument:
              "\"The employer sent an SMS accusing the developer of demanding 'extortion money' (extortion/blackmail accusation under TCK Art. 148) and insulted them with 'You are not honest!'.\"",
            courtRuling: "UNSUBSTANTIATED",
            rulingTitle: "BENCH RULING: FALSE CRIMINAL ACCUSATION & DEFAMATION DISMISSED",
            rulingReasoning:
              "Branding a legitimate compensation claim for 66.5 hours of documented engineering and an approved demo as 'extortion' constitutes slander under TCK Art. 267 and defamation under TCK Art. 125. The constitutional right to legal remedy cannot be smeared as a criminal act. This defense is frivolous and without merit.",
            legalBasis: "TCK Art. 267 / TCK Art. 125 / TMK Art. 24",
            evidenceRef: "EXHIBIT-C GSM SMS Transcript & Timestamp",
          },
          {
            id: "obj3",
            objectionTitle: "Objection 3: \"There was no written contract, we only talked verbally!\"",
            employerArgument:
              "\"There is no notarized or wet-signed contract. An oral understanding is not legally binding.\"",
            courtRuling: "TIME_BARRED",
            rulingTitle: "BENCH RULING: LEGALLY VOID DEFENSE · ORAL CONTRACT FULLY EXECUTED",
            rulingReasoning:
              "Under Turkish Code of Obligations Art. 470, contracts for work are not subject to mandatory written form. Handover of hosting/domain credentials, direct instructions for BizimHesap API and PayTR, 33 timestamped Git commits, and UI approvals on WhatsApp decisively establish the contract and its full performance. Under TBK Art. 484, the employer cannot evade termination damages.",
            legalBasis: "TBK Art. 470 / TBK Art. 484 / HMK Art. 199",
            evidenceRef: "EXHIBIT-A Hosting Handover & Git Timestamps",
          },
        ],
      },
      phase4: {
        title: "Phase 4: Enforceable Arbitral Award & Final Judgment",
        description:
          "The Arbitral Bench, having weighed Git version ledgers, WhatsApp admissions, and statutory provisions under TBK Art. 484/481, renders its final judgment.",
        decreeHeader: "IN THE NAME OF JUSTICE",
        decreeSubheader: "DIGITAL ARBITRAL TRIBUNAL FINAL AWARD",
        decreeNumber: "Award No: 2026/85000-K · Docket No: 2026/85000-KUYUMCU",
        verdictRulingTitle: "OPERATIVE VERDICT:",
        verdictItems: [
          "1. Claimant employer's unilateral wrongful termination and debt denial are PERMANENTLY DISMISSED,",
          "2. Finding that Respondent developer fully and properly executed the contracted platform across 22 days, 66.5 engineering hours, and 33 Git commits,",
          "3. Confirming that employer's WhatsApp statements constitute an IRREVOCABLE WRITTEN ADMISSION of the contract and deliverable under HMK Art. 188,",
          "4. Ordering immediate and unencumbered payment of 85,000 ₺ (Eighty-Five Thousand Turkish Liras) in base compensation to Respondent engineer under TBK Art. 484 and Art. 481,",
          "5. Reserving Respondent engineer's rights to pursue criminal prosecution under TCK Art. 125 (Defamation) and TCK Art. 267 (Slander) as well as moral damages for the 'extortion' and 'dishonest' slurs.",
        ],
        judicialReasoningTitle: "Judicial Opinion & Legal Basis:",
        judicialReasoning:
          "Software contracts are governed as contracts for work under the Turkish Code of Obligations (TBK Art. 470). If the client terminates the contract before or upon delivery, TBK Art. 484 requires compensating the completed work and fully indemnifying damages. 33 Git commits and WhatsApp admissions serve as conclusive proof of performance. Brandishing legitimate compensation claims as 'extortion' constitutes criminal slander.",
        signatureTitle: "Bench & Stenographer Attestations",
        signatureClerk: "Court Stenographer (System Audit Trail)",
        signaturePresident: "Presiding Arbitrator (Independent Forensic Witness)",
        sha256Seal: "TBK Art. 484 Award Fingerprint: 9f2c41ab7e0d5386c1b4a9f70e2d8c35b6a147f9e0c283d5a6b7c8d9e0f1a2b3",
        downloadPdfCta: "Download Official Judicial & Expert PDF Award",
        publicVerifyCta: "Open Public Verification Portal",
        qrNotice: "The official PDF bears a dynamic QR code and cryptographic court seal.",
      },
    },
    bottomCta: {
      title: "Never Leave a 50,000 ₺ - 500,000 ₺ Delivery in Jeopardy",
      description:
        "Bind your criteria to code from day one. Protect your hard work with ProofGuard forensic delivery proof and statutory acceptance under TBK Art. 484/481.",
      button: "Start Protected Contract",
      secondary: "Explore Trust Architecture",
    },
  },
};
