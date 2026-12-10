import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FreelancerCard } from "@/components/freelancer-card";
import { getDirectory, type DirectoryFreelancer } from "@/lib/data/freelancers";
import { appUrl } from "@/lib/env.server";
import { blogPostsForService } from "@/lib/marketing/blog-posts";
import { jsonLdScript, servicePageJsonLd } from "@/lib/marketing/json-ld";
import {
  relatedServicePages,
  servicePageBySlug,
  servicePagePath,
} from "@/lib/marketing/service-pages";
import { socialMetadata } from "@/lib/seo";

// The directory read uses the cookie-aware Supabase client, so this renders
// on request (same as /freelancerlar); unknown slugs 404 via notFound().
export const revalidate = 300;

function capitalize(s: string): string {
  return s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1);
}

function titleCase(s: string): string {
  return s.split(" ").map(capitalize).join(" ");
}

export async function generateMetadata({
  params,
}: Readonly<{ params: Promise<{ slug: string }> }>): Promise<Metadata> {
  const { slug } = await params;
  const page = servicePageBySlug(slug);
  if (!page) return {};
  const title = `${page.h1}: ${titleCase(page.pro)} Bul, Teklif Al | Lancerix`;
  const description = `${page.intro.split(". ")[0]}. Referans projelere bak, ${page.pro} seç, ücretsiz teklif iste.`.slice(0, 160);
  const path = servicePagePath(page.slug);
  return {
    title,
    description,
    alternates: { canonical: path },
    ...socialMetadata({ title, description, path }),
  };
}

const STEPS = [
  { t: "Referanslara bak", d: "Bu işi yapan freelancer'ların daha önce teslim ettiği projeleri incele." },
  { t: "Teklif iste", d: "Beğendiğin kişiye işini anlatan kısa bir brief gönder. Hesap açmak ücretsiz." },
  { t: "Sözleşmeyi imzala", d: "Fiyat, teslim tarihi ve revizyon hakkı yazılı gelir; kabul edince ikiniz imzalarsınız." },
];

export default async function ServicePage({
  params,
}: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const page = servicePageBySlug(slug);
  if (!page) notFound();

  // A directory read failure must not take a landing page down: the copy is
  // the point of the page, the live list is a bonus.
  let freelancers: DirectoryFreelancer[] = [];
  let hasMore = false;
  try {
    const result = await getDirectory(null, 1, page.service);
    freelancers = result.items.slice(0, 9);
    hasMore = result.hasMore || result.items.length > 9;
  } catch (error) {
    console.error("[hizmetler] directory unavailable", error);
  }

  const related = relatedServicePages(page);
  const posts = blogPostsForService(page.slug);
  const allHref = `/freelancerlar?hizmet=${page.service}` as Route;
  const jsonLd = servicePageJsonLd(appUrl(), page, freelancers);

  return (
    <div className="flex flex-col gap-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />

      <nav aria-label="Konum" className="text-xs text-zinc-500">
        <Link href="/" className="hover:underline">Ana Sayfa</Link>
        <span className="mx-1.5">/</span>
        <Link href={"/hizmetler" as Route} className="hover:underline">Hizmetler</Link>
        <span className="mx-1.5">/</span>
        <span className="text-zinc-700 dark:text-zinc-300">{page.name}</span>
      </nav>

      <header className="-mt-8 max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
          {page.h1}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">{page.intro}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={freelancers.length > 0 ? "#freelancerlar" as Route : allHref}
            className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-foreground"
          >
            {capitalize(page.pro)} seç, teklif iste
          </Link>
          <Link
            href="/register"
            className="rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          >
            Bu işi yapıyorum, profil aç
          </Link>
        </div>
      </header>

      <section id="freelancerlar" aria-labelledby="fl-baslik" className="scroll-mt-20">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="fl-baslik" className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">
            {page.name} yapan freelancer&apos;lar
          </h2>
          {hasMore ? (
            <Link href={allHref} className="text-sm font-semibold text-brand">
              Tümünü gör &rarr;
            </Link>
          ) : null}
        </div>
        {freelancers.length > 0 ? (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {freelancers.map((f) => (
              <FreelancerCard key={f.publicId} f={f} />
            ))}
          </ul>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
            Bu hizmette yeni profiller yayına giriyor.{" "}
            <Link href={"/freelancerlar" as Route} className="font-semibold text-brand underline underline-offset-4">
              Tüm freelancer&apos;lara göz at
            </Link>{" "}
            ya da bu işi yapıyorsan{" "}
            <Link href="/register" className="font-semibold text-brand underline underline-offset-4">
              profilini ilk sen aç
            </Link>
            .
          </div>
        )}
      </section>

      <section aria-labelledby="nasil-baslik">
        <h2 id="nasil-baslik" className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">
          {page.name} Lancerix&apos;te nasıl yaptırılır?
        </h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.t} className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <span className="font-mono text-xs text-brand">0{i + 1}</span>
              <p className="mt-1 font-semibold text-zinc-950 dark:text-zinc-50">{s.t}</p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{s.d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          Ödeme Lancerix üzerinden geçmez: freelancer ile aranızda, sözleşmede yazan koşulla
          yapılır. Lancerix komisyon almaz.
        </p>
      </section>

      <div className="grid gap-8 md:grid-cols-2">
        <section aria-labelledby="teslim-baslik">
          <h2 id="teslim-baslik" className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
            Bir {page.pro} neler teslim eder?
          </h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
            {page.deliverables.map((d) => <li key={d}>{d}</li>)}
          </ul>
        </section>
        <section aria-labelledby="brief-baslik">
          <h2 id="brief-baslik" className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
            Teklif isterken neleri yazmalısın?
          </h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
            {page.brief.map((d) => <li key={d}>{d}</li>)}
          </ul>
        </section>
      </div>

      <section aria-labelledby="fiyat-baslik" className="max-w-3xl">
        <h2 id="fiyat-baslik" className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
          {page.name} fiyatı neye göre değişir?
        </h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Lancerix&apos;te sabit fiyat listesi yok; her iş için freelancer yazılı teklif verir.
          Teklifleri karşılaştırırken şunlara bak:
        </p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
          {page.priceFactors.map((d) => <li key={d}>{d}</li>)}
        </ul>
      </section>

      <section aria-labelledby="sss-baslik" className="max-w-3xl">
        <h2 id="sss-baslik" className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
          Sık sorulan sorular
        </h2>
        <div className="mt-3 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {page.faqs.map((f) => (
            <details key={f.q} className="group p-4" open>
              <summary className="cursor-pointer font-medium text-zinc-950 dark:text-zinc-50">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="diger-adlar" className="max-w-3xl">
        <h2 id="diger-adlar" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Bu hizmet şöyle de aranıyor
        </h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{page.keywords.join(" · ")}</p>
      </section>

      {posts.length > 0 ? (
        <section aria-labelledby="rehber-baslik">
          <h2 id="rehber-baslik" className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
            İlgili rehberler
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            {posts.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}` as Route} className="font-medium text-brand underline-offset-4 hover:underline">
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section aria-labelledby="ilgili-baslik">
          <h2 id="ilgili-baslik" className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
            İlgili hizmetler
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {related.map((r) => (
              <li key={r.slug}>
                <Link
                  href={servicePagePath(r.slug) as Route}
                  className="inline-block rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-brand dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                >
                  {r.h1}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
