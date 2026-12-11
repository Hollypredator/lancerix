import type { Metadata, Route } from "next";
import Link from "next/link";

import { socialMetadata } from "@/lib/seo";
import { SERVICE_PAGES, servicePagePath } from "@/lib/marketing/service-pages";
import {
  PROJECT_CATEGORIES,
  PROJECT_CATEGORY_INFO,
} from "@/lib/validations/project-category";
import { serviceCategory } from "@/lib/validations/services";

const TITLE = "Hizmetler: Logo, Web Sitesi, Video, Reklam ve Daha Fazlası | Lancerix";
const DESCRIPTION =
  "Yaptırmak istediğin işi seç: logo tasarımı, web sitesi, e-ticaret, mobil uygulama, video kurgu, sosyal medya, SEO. O işi yapan freelancer'lara bak, teklif iste.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/hizmetler" },
  ...socialMetadata({ title: TITLE, description: DESCRIPTION, path: "/hizmetler" }),
};

export default function ServicesHubPage() {
  return (
    <div className="flex flex-col gap-10">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Ne yaptırmak istiyorsun?
        </h1>
        <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400">
          İşini seç, o işi yapan freelancer&apos;ların referans projelerine bak ve beğendiğin
          kişiden doğrudan teklif iste. Fiyat ve teslim tarihi yazılı teklifle netleşir,
          kabul edince sözleşmeyi birlikte imzalarsınız.
        </p>
      </header>

      {PROJECT_CATEGORIES.map((category) => {
        const pages = SERVICE_PAGES.filter((p) => serviceCategory(p.service) === category);
        if (pages.length === 0) return null;
        return (
          <section key={category} aria-labelledby={`kat-${category}`}>
            <h2
              id={`kat-${category}`}
              className="text-lg font-semibold text-zinc-950 dark:text-zinc-50"
            >
              {PROJECT_CATEGORY_INFO[category].label}
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pages.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={servicePagePath(p.slug) as Route}
                    className="block h-full rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-brand dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    <span className="font-semibold text-zinc-950 dark:text-zinc-50">{p.h1}</span>
                    <span className="mt-1 line-clamp-2 block text-sm text-zinc-600 dark:text-zinc-400">
                      {p.intro}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
