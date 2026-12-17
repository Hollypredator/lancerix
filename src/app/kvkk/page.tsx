import type { Metadata } from "next";
import Link from "next/link";

import { Mark } from "@/components/brand/mark";

const TITLE = "KVKK Aydınlatma Metni — Lancerix";
const DESCRIPTION =
  "Lancerix hangi kişisel verileri, hangi amaçla işliyor, kimlerle paylaşıyor ve haklarını nasıl kullanırsın.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/kvkk" },
};

// DRAFT: needs a lawyer's review, and the bracketed fields need the founder's
// real details, before this page goes live.
const CONTROLLER = {
  name: "[Ad soyad ya da şirket unvanı: doldurulacak]",
  address: "[Açık adres: doldurulacak]",
  email: "hello@lancerix.com",
};

// What the code actually processes and sends out. Update this page when a
// form field, a table with personal data or an external service changes.
const SECTIONS: { heading: string; body?: string[]; items?: string[] }[] = [
  {
    heading: "Veri sorumlusu",
    body: [
      "6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) kapsamında veri sorumlusu:",
    ],
    items: [
      CONTROLLER.name,
      `Adres: ${CONTROLLER.address}`,
      `E-posta: ${CONTROLLER.email}`,
    ],
  },
  {
    heading: "İşlenen kişisel veriler",
    items: [
      "Hesap: ad soyad ya da ajans adı, e-posta, parola (kimlik doğrulama sağlayıcısında özetlenmiş olarak saklanır), hesap türü ve doldurursan “bizi nereden duydun” yanıtı.",
      "Profil: başlık, tanıtım yazısı, uzmanlıklar, yetenekler, konum, web sitesi, sosyal bağlantılar, profil ve kapak görseli, referans projeleri ve görselleri, YouTube tanıtım videosu bağlantısı, başlangıç fiyatı, ajanslar için ekip büyüklüğü.",
      "Teklif ve sözleşme: teklif talebinin başlığı ve açıklaması, iş kapsamı, tutar, teslim tarihi, ödeme notu, revizyon istekleri ve sözleşme yazışmaları.",
      "İmza kaydı: sözleşmeyi imzaladığın an, IP adresin, tarayıcı bilgin (user agent) ve imzalanan metnin özeti (SHA-256).",
      "Lancerix hizmet alımları: Pro üyelik ve öne çıkarma kayıtları, durumları, dönemleri ve ödeme sağlayıcısındaki işlem referansı. Kart bilgin Lancerix'e ulaşmaz.",
      "Kullanım ve teknik veriler: sayfa görüntülemeleri, sınırlı sayıda kullanım olayı ve barındırma hizmetinin tuttuğu sunucu kayıtları (IP adresi gibi).",
      "Önceki sürümlerden kalan veriler: Lancerix'in eski sürümlerinde girdiysen T.C. kimlik numarası, IBAN ya da şirket bilgileri. Bunlar artık istenmez; silinmelerini isteyebilirsin.",
    ],
  },
  {
    heading: "İşleme amaçları ve hukuki sebepler",
    items: [
      "Hesabını açmak, profilini yayınlamak, teklif ve sözleşme akışını çalıştırmak: sözleşmenin kurulması ve ifası (KVKK md. 5/2-c).",
      "Pro üyelik ve öne çıkarma hizmetini sunmak: sözleşmenin ifası (md. 5/2-c).",
      "Teklif, mesaj ve sözleşme bildirimlerini e-postayla göndermek: sözleşmenin ifası (md. 5/2-c). Pazarlama e-postası göndermiyoruz.",
      "İmza kanıtını saklamak ve olası uyuşmazlıklarda kullanmak: bir hakkın tesisi, kullanılması veya korunması (md. 5/2-e).",
      "Güvenlik, kötüye kullanımın önlenmesi ve hizmetin ölçülmesi: meşru menfaat (md. 5/2-f).",
      "Kanundan doğan yükümlülükler ve yetkili makam talepleri: hukuki yükümlülük (md. 5/2-ç).",
    ],
  },
  {
    heading: "Toplama yöntemi",
    body: [
      "Verilerin, lancerix.com üzerindeki formları doldurduğunda, dosya yüklediğinde ve siteyi kullandığında elektronik ortamda, kısmen veya tamamen otomatik yollarla toplanır.",
    ],
  },
  {
    heading: "Kimlere, neden aktarılır",
    items: [
      "Herkese açık olarak: profilini yayına alırsan adın, profil bilgilerin, görsellerin ve referansların internette herkes tarafından görülebilir ve arama motorlarınca dizine eklenebilir. E-postan ve IBAN'ın bu sayfalarda gösterilmez.",
      "Karşı tarafa: teklif istediğin freelancer ya da sana teklif gönderen kullanıcı; adını, talebini, teklifini, yazışmayı ve sözleşmeyi görür.",
      "Supabase: veritabanı, kimlik doğrulama ve görsel depolama.",
      "Vercel: sitenin barındırılması, sunucu kayıtları ve çerezsiz ziyaret istatistikleri (Vercel Web Analytics).",
      "Resend: işlem e-postalarının gönderimi (alıcı adresi ve e-posta içeriği; örneğin karşı tarafın adı, iş başlığı, mesajın kısa bir önizlemesi).",
      "Polar: Lancerix'in ücretli hizmetlerinde kayıtlı satıcı (merchant of record). Ödeme sayfasında girdiğin ad, e-posta, fatura ve kart bilgilerini Polar kendi koşulları ve gizlilik politikasıyla işler.",
      "YouTube (Google): tanıtım videosu olan bir profil sayfasını açtığında video youtube-nocookie.com üzerinden yüklenir ve tarayıcın Google sunucularına bağlanır.",
      "Yetkili kamu kurumları ve yargı mercileri: kanunun zorunlu kıldığı hallerde.",
    ],
  },
  {
    heading: "Yurt dışına aktarım",
    body: [
      "Yukarıdaki hizmet sağlayıcıların bir kısmı yurt dışında yerleşiktir veya sunucuları yurt dışındadır. Bu nedenle kişisel verilerin KVKK'nın 9. maddesindeki koşullar çerçevesinde yurt dışına aktarılabilir.",
    ],
  },
  {
    heading: "Çerezler ve tarayıcı depolaması",
    body: [
      "Oturumunu açık tutmak için zorunlu çerezler kullanılır. “Projeni anlat” alanına yazdığın metin, formu kaybetmemen için tarayıcında (localStorage) en fazla 24 saat geçerli olacak şekilde tutulur. Reklam veya takip çerezi kullanmıyoruz.",
    ],
  },
  {
    heading: "Saklama süresi",
    body: [
      "Hesap ve profil verileri hesabın açık olduğu sürece saklanır. İmzalanmış sözleşmeler ve imza kayıtları, hesabın kapatılsa bile ilgili zamanaşımı süreleri ve yasal saklama yükümlülükleri boyunca saklanabilir.",
    ],
  },
  {
    heading: "Hakların",
    body: ["KVKK'nın 11. maddesi uyarınca veri sorumlusuna başvurarak:"],
    items: [
      "kişisel verilerinin işlenip işlenmediğini öğrenebilir, işlenmişse bilgi isteyebilirsin,",
      "işleme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenebilirsin,",
      "yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri öğrenebilirsin,",
      "eksik veya yanlış işlenen verilerin düzeltilmesini isteyebilirsin,",
      "md. 7'deki koşullarla verilerinin silinmesini veya yok edilmesini isteyebilirsin,",
      "düzeltme, silme ve yok etme işlemlerinin verilerin aktarıldığı üçüncü kişilere bildirilmesini isteyebilirsin,",
      "münhasıran otomatik sistemlerle yapılan analiz sonucu aleyhine çıkan bir sonuca itiraz edebilirsin,",
      "kanuna aykırı işleme nedeniyle zarara uğrarsan zararın giderilmesini talep edebilirsin.",
    ],
  },
  {
    heading: "Başvuru",
    body: [
      `Taleplerini ${CONTROLLER.email} adresine ya da yukarıdaki adrese yazılı olarak iletebilirsin. Başvurular en geç 30 gün içinde yanıtlanır. Yanıtı yetersiz bulursan Kişisel Verileri Koruma Kurulu'na şikâyette bulunabilirsin.`,
    ],
  },
];

export default function KvkkPage() {
  return (
    <main className="min-h-[100dvh] bg-white">
      <div className="mx-auto max-w-3xl px-6 py-16 md:py-24">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-slate-900 transition-colors hover:text-slate-600"
        >
          <Mark className="text-brand size-4" />
          Lancerix
        </Link>

        <header className="mt-12 border-b border-slate-200 pb-8">
          <p className="mono text-brand text-xs tracking-[0.14em]">17 ARALIK 2026</p>
          <h1 className="font-display mt-3 text-3xl font-medium tracking-tight text-slate-900 md:text-4xl">
            Kişisel Verilerin Korunması Aydınlatma Metni
          </h1>
          <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-slate-500">
            Lancerix&apos;i kullanırken hangi verilerini işlediğimiz, neden işlediğimiz,
            kimlerle paylaştığımız ve haklarını nasıl kullanacağın.
          </p>
        </header>

        <div className="mt-12 flex flex-col gap-10">
          {SECTIONS.map((section) => (
            <section key={section.heading}>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                {section.heading}
              </h2>
              <div className="mt-3 flex max-w-[68ch] flex-col gap-3 text-base leading-relaxed text-slate-600">
                {section.body?.map((p) => <p key={p}>{p}</p>)}
                {section.items ? (
                  <ul className="flex list-disc flex-col gap-2 pl-5">
                    {section.items.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
