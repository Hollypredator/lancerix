import type { Metadata, Route } from "next";
import Link from "next/link";

import { Mark } from "@/components/brand/mark";
import { CookiePreferencesButton } from "@/components/consent/preferences-button";

const TITLE = "Çerez Politikası — Lancerix";
const DESCRIPTION =
  "Lancerix hangi çerezleri ve tarayıcı depolamasını kullanıyor, tercihini nasıl değiştirirsin.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/cerez-politikasi" },
};

// DRAFT: needs a lawyer's review. Keep in step with src/lib/consent/consent.ts.
const ROWS = [
  {
    name: "sb-…-auth-token (çerez)",
    kind: "Zorunlu",
    purpose: "Giriş yaptığında oturumunu açık tutar.",
    duration: "Oturum süresince; çıkış yaptığında silinir.",
  },
  {
    name: "lx_consent (çerez)",
    kind: "Zorunlu",
    purpose: "Çerez tercihini hatırlar.",
    duration: "6 ay",
  },
  {
    name: "lx:brief (tarayıcı depolaması)",
    kind: "Zorunlu",
    purpose: "“Projeni anlat” alanına yazdığın metni, formu kaybetmemen için tarayıcında tutar.",
    duration: "En fazla 24 saat geçerlidir.",
  },
  {
    name: "Vercel Web Analytics",
    kind: "İsteğe bağlı: ölçüm",
    purpose: "Sayfa görüntülemelerini ve sınırlı sayıda kullanım olayını ölçer. Çerez bırakmaz.",
    duration: "Yalnızca “Kabul et” seçersen çalışır.",
  },
  {
    name: "YouTube (youtube-nocookie.com)",
    kind: "İsteğe bağlı: üçüncü taraf",
    purpose: "Profillerdeki tanıtım videosunu gösterir. Video yüklendiğinde Google çerez ya da benzeri depolama kullanabilir.",
    duration: "“Kabul et” seçersen ya da bir videoda “Videoyu yükle”ye basarsan yüklenir.",
  },
];

const H2 = "text-lg font-semibold tracking-tight text-slate-900";
const TEXT = "mt-3 max-w-[68ch] text-base leading-relaxed text-slate-600";

export default function CookiePolicyPage() {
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
          <p className="mono text-brand text-xs tracking-[0.14em]">18 ARALIK 2026</p>
          <h1 className="font-display mt-3 text-3xl font-medium tracking-tight text-slate-900 md:text-4xl">
            Çerez Politikası
          </h1>
          <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-slate-500">
            Sitede kullanılan çerezler, benzeri teknolojiler ve tercihlerin.
            Reklam ya da siteler arası takip çerezi kullanmıyoruz.
          </p>
        </header>

        <div className="mt-12 flex flex-col gap-10">
          <section>
            <h2 className={H2}>Neler kullanılıyor</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {ROWS.map((r) => (
                <li key={r.name} className="rounded-xl border border-slate-200 p-4">
                  <p className="text-sm font-semibold text-slate-900">{r.name}</p>
                  <p className="text-brand mt-0.5 text-xs font-semibold">{r.kind}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{r.purpose}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500">{r.duration}</p>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className={H2}>Seçenekler</h2>
            <ul className={`${TEXT} flex list-disc flex-col gap-2 pl-5`}>
              <li>Kabul et: zorunlu olanlara ek olarak ölçüm ve YouTube videoları açılır.</li>
              <li>Sadece zorunlu: yalnızca zorunlu olanlar kullanılır.</li>
              <li>
                Reddet: isteğe bağlı her şeyi reddedersin. Site çalışsın diye
                zorunlu olanlar kullanılmaya devam eder.
              </li>
            </ul>
          </section>

          <section>
            <h2 className={H2}>Tercihini değiştirmek</h2>
            <p className={TEXT}>
              Tercihini istediğin zaman değiştirebilir ya da geri alabilirsin.
              Çerezleri tarayıcının ayarlarından da silebilirsin; zorunlu
              çerezleri engellersen giriş yapamazsın.
            </p>
            <CookiePreferencesButton className="mt-4 h-10 rounded-full border border-slate-300 px-5 text-sm font-semibold text-slate-900 hover:bg-slate-50">
              Çerez tercihlerini aç
            </CookiePreferencesButton>
          </section>

          <section>
            <h2 className={H2}>Kişisel veriler</h2>
            <p className={TEXT}>
              Kişisel verilerinin nasıl işlendiği ve haklarını{" "}
              <Link href={"/kvkk" as Route} className="font-semibold underline underline-offset-4">
                KVKK Aydınlatma Metni
              </Link>
              &apos;nde bulabilirsin. Sorular için: hello@lancerix.com
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
