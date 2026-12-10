import type { Metadata, Route } from "next";
import Link from "next/link";

import { BLOG_POSTS } from "@/lib/marketing/blog-posts";
import { socialMetadata } from "@/lib/seo";

const TITLE = "Blog: Freelancer ile Çalışma Rehberleri | Lancerix";
const DESCRIPTION =
  "Logo, web sitesi, e-ticaret ve daha fazlasını yaptırırken bilmen gerekenler: brief yazma, teklif karşılaştırma, sözleşme ve freelancer seçme rehberleri.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/blog" },
  ...socialMetadata({ title: TITLE, description: DESCRIPTION, path: "/blog" }),
};

const DATE = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" });

export default function BlogIndexPage() {
  const posts = [...BLOG_POSTS].sort((a, b) => b.published.localeCompare(a.published));
  return (
    <div className="flex flex-col gap-8">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">Blog</h1>
        <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400">
          Bir işi dışarıya yaptırmadan önce bilmen gerekenler ve freelancer&apos;lar için profil rehberleri.
        </p>
      </header>
      <ul className="grid gap-4 md:grid-cols-2">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/blog/${p.slug}` as Route}
              className="block h-full rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-brand dark:border-zinc-800 dark:bg-zinc-900"
            >
              <time dateTime={p.published} className="text-xs text-zinc-500">
                {DATE.format(new Date(p.published))}
              </time>
              <h2 className="mt-1 text-lg font-semibold text-zinc-950 dark:text-zinc-50">{p.title}</h2>
              <p className="mt-2 line-clamp-3 text-sm text-zinc-600 dark:text-zinc-400">{p.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
