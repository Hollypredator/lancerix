import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { appUrl } from "@/lib/env.server";
import { BLOG_POSTS, blogPostBySlug } from "@/lib/marketing/blog-posts";
import { blogPostJsonLd, jsonLdScript } from "@/lib/marketing/json-ld";
import { servicePageBySlug, servicePagePath } from "@/lib/marketing/service-pages";
import { socialMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: Readonly<{ params: Promise<{ slug: string }> }>): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPostBySlug(slug);
  if (!post) return {};
  const path = `/blog/${post.slug}`;
  const base = socialMetadata({ title: post.title, description: post.description, path });
  return {
    title: `${post.title} | Lancerix`,
    description: post.description,
    alternates: { canonical: path },
    ...base,
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: post.published,
      modifiedTime: post.updated,
      authors: ["Samed Çoban"],
    },
  };
}

const DATE = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" });

export default async function BlogPostPage({
  params,
}: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const post = blogPostBySlug(slug);
  if (!post) notFound();

  const services = post.services
    .map((s) => servicePageBySlug(s))
    .filter((s): s is NonNullable<typeof s> => s !== null);
  const others = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);
  const jsonLd = blogPostJsonLd(appUrl(), post);

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />

      <nav aria-label="Konum" className="text-xs text-zinc-500">
        <Link href="/" className="hover:underline">Ana Sayfa</Link>
        <span className="mx-1.5">/</span>
        <Link href={"/blog" as Route} className="hover:underline">Blog</Link>
      </nav>

      <header className="-mt-4">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
          {post.title}
        </h1>
        <p className="mt-3 text-sm text-zinc-500">
          <Link href={"/hakkinda" as Route} className="hover:underline">Samed Çoban</Link>
          {" · "}
          <time dateTime={post.updated}>Güncellendi: {DATE.format(new Date(post.updated))}</time>
        </p>
      </header>

      <p className="rounded-xl border-l-4 border-brand bg-white p-5 text-base leading-relaxed text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
        <strong className="font-semibold">Kısa cevap: </strong>
        {post.answer}
      </p>

      {post.sections.map((s) => (
        <section key={s.h2} className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">{s.h2}</h2>
          {s.paragraphs.map((para) => (
            <p key={para.slice(0, 40)} className="leading-relaxed text-zinc-700 dark:text-zinc-300">
              {para}
            </p>
          ))}
          {s.list ? (
            <ul className="list-disc space-y-1.5 pl-5 text-zinc-700 dark:text-zinc-300">
              {s.list.map((li) => <li key={li}>{li}</li>)}
            </ul>
          ) : null}
        </section>
      ))}

      {services.length > 0 ? (
        <aside className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
            İşini yapacak freelancer&apos;ı bul
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Referans projelerine bak, beğendiğin kişiden doğrudan teklif iste. Hesap açmak ücretsiz.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {services.map((s) => (
              <li key={s.slug}>
                <Link
                  href={servicePagePath(s.slug) as Route}
                  className="inline-block rounded-full bg-brand px-3 py-1.5 text-sm font-semibold text-brand-foreground"
                >
                  {s.h1}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}

      <section className="border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Diğer yazılar</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {others.map((p) => (
            <li key={p.slug}>
              <Link href={`/blog/${p.slug}` as Route} className="text-brand underline-offset-4 hover:underline">
                {p.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
