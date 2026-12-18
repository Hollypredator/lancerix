"use client";

import { Analytics } from "@vercel/analytics/next";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { allowsOptional, type ConsentChoice } from "@/lib/consent/consent";
import { localeFromPath } from "@/lib/i18n/config";

import { OPEN_PREFERENCES, saveConsent, useConsent } from "./use-consent";

const COPY = {
  tr: {
    label: "Çerez tercihleri",
    body: "Oturumun için zorunlu çerezleri kullanıyoruz. İzin verirsen ziyaret istatistiklerini ölçer ve profillerdeki YouTube videolarını doğrudan gösteririz.",
    policy: "Çerez politikası",
    accept: "Kabul et",
    reject: "Reddet",
    necessary: "Sadece zorunlu",
  },
  en: {
    label: "Cookie preferences",
    body: "We use the cookies needed to keep you signed in. If you allow it, we also measure visits and show YouTube videos on profiles directly.",
    policy: "Cookie policy (Turkish)",
    accept: "Accept",
    reject: "Reject",
    necessary: "Necessary only",
  },
} as const;

/** The consent banner, plus the analytics script once it is accepted. */
export function CookieConsent({
  initial,
}: Readonly<{ initial: ConsentChoice | null }>) {
  const choice = useConsent(initial);
  const t = COPY[localeFromPath(usePathname() ?? "/")];
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(OPEN_PREFERENCES, open);
    return () => window.removeEventListener(OPEN_PREFERENCES, open);
  }, []);

  function choose(next: ConsentChoice) {
    setReopened(false);
    saveConsent(next);
  }

  const button =
    "h-10 flex-1 rounded-full border px-5 text-sm font-semibold whitespace-nowrap transition-colors sm:flex-none";
  const outline = `${button} border-border bg-background text-foreground hover:bg-muted`;

  return (
    <>
      {allowsOptional(choice) ? <Analytics /> : null}
      {choice === null || reopened ? (
        <section
          aria-label={t.label}
          className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-3xl rounded-2xl border border-border bg-background p-4 shadow-xl sm:p-5"
        >
          <p className="text-sm leading-relaxed text-foreground">
            {t.body}{" "}
            <Link
              href={"/cerez-politikasi" as Route}
              className="font-semibold underline underline-offset-4"
            >
              {t.policy}
            </Link>
          </p>
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button type="button" className={outline} onClick={() => choose("rejected")}>
              {t.reject}
            </button>
            <button type="button" className={outline} onClick={() => choose("necessary")}>
              {t.necessary}
            </button>
            <button
              type="button"
              className={`${button} border-foreground bg-foreground text-background hover:opacity-90`}
              onClick={() => choose("all")}
            >
              {t.accept}
            </button>
          </div>
        </section>
      ) : null}
    </>
  );
}
