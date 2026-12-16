import type { Metadata } from "next";
import Link from "next/link";

import { socialMetadata } from "@/lib/seo";
import { FREE_REFERENCE_LIMIT, PRO_REFERENCE_LIMIT } from "@/lib/validations/directory";

const TITLE = "Sıralama ve öne çıkarma politikası - Lancerix";
const DESCRIPTION =
  "Freelancer listesinde kimin, hangi sırayla göründüğünü ve neyin ücretli olduğunu açıkça anlatıyoruz.";
const UPDATED = "16 Aralık 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/freelancerlar/siralama-politikasi" },
  ...socialMetadata({ title: TITLE, description: DESCRIPTION, path: "/freelancerlar/siralama-politikasi" }),
};

/**
 * Plain-language disclosure of how the directory orders profiles and what is
 * paid. Every statement here mirrors code: keep it in step with
 * public_freelancers() (Pro first, then listed_at desc),
 * public_brief_candidates() (similar reference, then Pro, then rank, then newest),
 * public_featured_freelancers() (hourly shuffle, 12 slots) and the listing
 * trigger in 20261209020000_freelancer_profiles.sql. If one of those changes,
 * change this page and its UPDATED date in the same commit.
 */
const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "Listede kim görünür",
    body: [
      "Profilinde başlık, en az 20 karakterlik tanıtım yazısı, en az bir hizmet ve en az bir referans projesi olan ve profilini yayına alan freelancer listede görünür. Son referansını silen freelancer listeden otomatik çıkar.",
      "Freelancer'lar ve ajanslar ayrı listelenir. Profil sahibi kendini freelancer ya da ajans olarak seçer; ajanslar Ajanslar sayfasında, \"Projeni anlat\" sonuçlarında da ayrı bir başlık altında görünür. Aşağıdaki kurallar her iki listede aynıdır ve her liste kendi içinde sıralanır.",
      "Referans projeler freelancer'ın kendi beyanıdır. Lancerix şu an her projeyi tek tek doğrulamıyor. Bağlantıya tıklayıp işi kendin gör, gerekirse teklif sürecinde soru sor.",
    ],
  },
  {
    title: "Sıralama nasıl çalışır",
    body: [
      "Liste iki kurala göre sıralanır: önce Pro üyeler, sonra en son yayına girenler. Kategori veya hizmet seçtiğinde aynı kurallar, yalnızca o hizmeti seçmiş freelancer'lar arasında uygulanır.",
      "\"Projeni anlat\" ile arama yaptığında, önce brief'inle en az iki kelimeyi (kısa brief'lerde bir kelimeyi) paylaşan bir referans projesi olan freelancer'lar, eşitlikte Pro üyeler, sonra kelimeleri profilinde daha çok geçenler, en son da en yeni yayına girenler gösterilir. Benzerlik, kelimelerin referans başlığı, açıklaması, profil başlığı ve tanıtım yazısında geçmesine bakar. Bir kalite puanı değildir. Ücretli öne çıkarılanlar bu listeye karışmaz, ayrı ve etiketli bir alanda durur.",
      "Sıra bir kalite puanı değildir. Üstte olan daha iyi demek değil, Pro üye ya da daha yeni demektir. Lancerix'te yıldız puanı veya yorum yok; para karşılığı puan ya da yorum satılmaz.",
    ],
  },
  {
    title: "Öne çıkanlar ücretlidir",
    body: [
      "Liste üstündeki \"Öne çıkanlar\" alanı ücretli bir yerdir. Freelancer 7 günlük öne çıkarma satın alır; aynı anda en fazla 12 kişi öne çıkabilir ve sıraları her saat karışık olarak yenilenir.",
      "Öne çıkarılan freelancer ana listede de kendi normal sırasında görünmeye devam eder. Öne çıkarma ana listedeki sırayı değiştirmez.",
    ],
  },
  {
    title: "Pro üyelik ne sağlar",
    body: [
      `Pro aylık bir üyeliktir: ${PRO_REFERENCE_LIMIT} referans projesi (ücretsiz hesapta ${FREE_REFERENCE_LIMIT}), profilde Pro rozeti ve listede önce görünmek. Pro iş garantisi vermez; müşteri yine profili ve işleri görüp kendisi seçer.`,
    ],
  },
  {
    title: "Lancerix ne yapmaz",
    body: [
      "Komisyon almaz. Ödeme müşteriyle freelancer arasında doğrudan yapılır.",
      "Talebini ihaleye çıkarmaz. Teklif isteğin yalnızca seçtiğin freelancer'a gider, başkasına dağıtılmaz.",
    ],
  },
];

export default function RankingPolicyPage() {
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-10">
      <header className="flex flex-col gap-3 border-b border-zinc-200 pb-8 dark:border-zinc-800">
        <Link href="/freelancerlar" className="text-sm font-medium text-brand">
          &larr; Freelancer&apos;lar
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
          Sıralama ve öne çıkarma politikası
        </h1>
        <p className="max-w-[62ch] text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Listede kimin, hangi sırayla göründüğünü ve neyin ücretli olduğunu burada açıkça yazıyoruz.
          Son güncelleme: {UPDATED}.
        </p>
      </header>

      {SECTIONS.map((s, i) => (
        <section key={s.title} className="grid gap-3 sm:grid-cols-[2.5rem_1fr]">
          <span aria-hidden className="hidden pt-1 font-mono text-xs text-zinc-400 sm:block">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              {s.title}
            </h2>
            {s.body.map((p, j) => (
              <p
                key={j}
                className="max-w-[65ch] text-sm leading-relaxed text-zinc-700 dark:text-zinc-300"
              >
                {p}
              </p>
            ))}
          </div>
        </section>
      ))}

      <footer className="border-t border-zinc-200 pt-6 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
        Uygunsuz ya da yanıltıcı bir profil gördüysen{" "}
        <a
          href="mailto:hello@lancerix.com"
          className="font-medium text-zinc-950 underline underline-offset-2 dark:text-zinc-50"
        >
          hello@lancerix.com
        </a>{" "}
        adresine yaz.
      </footer>
    </article>
  );
}
