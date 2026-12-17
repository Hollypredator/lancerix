const OFFERS = {
  pro: [
    ["Hizmet", "Freelancer Pro üyeliği: 20 referans projesine kadar, “Pro” rozeti ve listede ücretsiz profillerin önünde gösterim. İş ya da müşteri garantisi içermez."],
    ["Süre ve yenileme", "Aylık aboneliktir; iptal edilene kadar her ay otomatik yenilenir ve ücret yeniden tahsil edilir."],
    ["İptal", "Dilediğin zaman, Polar'ın gönderdiği makbuz e-postasındaki abonelik yönetimi bağlantısından ya da hello@lancerix.com adresine yazarak iptal edebilirsin. İptal dönem sonunda geçerli olur; o tarihe kadar Pro kalırsın."],
  ],
  boost: [
    ["Hizmet", "Profilinin 7 gün boyunca “ücretli öne çıkarma” alanında gösterilmesi. Görüntülenme, teklif ya da iş garantisi içermez."],
    ["Süre ve yenileme", "7 gün, tek seferlik ödeme. Otomatik yenilenmez; süre bitince öne çıkarma kendiliğinden sona erer."],
  ],
} as const;

const COMMON = [
  ["Fiyat ve satıcı", "Vergiler dahil toplam tutar, onaylamadan önce ödeme sayfasında gösterilir. Ödemeyi kayıtlı satıcı (merchant of record) olarak Polar alır ve faturayı/makbuzu Polar düzenler."],
  ["Cayma hakkı", "Tüketiciysen mesafeli sözleşmelerde kural olarak 14 gün içinde cayma hakkın vardır. Ancak bu, elektronik ortamda anında ifa edilen bir dijital hizmettir: onayınla ödemenin hemen ardından başlar ve Mesafeli Sözleşmeler Yönetmeliği md. 15 uyarınca cayma hakkının istisnaları arasındadır. Ödemeyi tamamlayarak hizmetin hemen başlamasını istemiş ve bu istisna hakkında bilgilendirilmiş olursun."],
  ["Sorular ve şikâyet", "hello@lancerix.com. Tüketici uyuşmazlıklarında Tüketici Hakem Heyetlerine veya Tüketici Mahkemelerine başvurabilirsin."],
] as const;

/**
 * Pre-contract information shown above a paid button. DRAFT wording: needs a
 * lawyer's review. Keep in step with what the Polar products actually do.
 */
export function PurchaseDisclosure({ kind }: Readonly<{ kind: keyof typeof OFFERS }>) {
  return (
    <section
      aria-label="Ön bilgilendirme"
      className="max-w-2xl rounded-xl border border-border bg-muted/40 p-4"
    >
      <h3 className="text-sm font-semibold">Ödemeden önce</h3>
      <dl className="mt-3 flex flex-col gap-2.5 text-xs leading-relaxed">
        {[...OFFERS[kind], ...COMMON].map(([term, text]) => (
          <div key={term}>
            <dt className="font-semibold text-foreground">{term}</dt>
            <dd className="mt-0.5 text-muted-foreground">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
