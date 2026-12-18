import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { Plus_Jakarta_Sans, IBM_Plex_Mono, Outfit } from "next/font/google";

import { CookieConsent } from "@/components/consent/cookie-consent";
import { CONSENT_COOKIE, parseConsent } from "@/lib/consent/consent";
import { appUrl } from "@/lib/env.server";
import { localeFromPath } from "@/lib/i18n/config";
import { socialMetadata } from "@/lib/seo";

import "./globals.css";

/**
 * The machine voice: timestamps, contract codes, hashes, amounts.
 */
const mono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-mono-plex",
  display: "swap",
});

/**
 * The authoritative display voice: punchy headings, hero titles, metrics, badges.
 * Modern geometric grotesque with high impact and commanding presence.
 */
const outfit = Outfit({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-outfit",
  display: "swap",
});

/**
 * The primary font used across the application for body and UI elements.
 * Modern, clean, and extremely legible.
 */
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const DEFAULT_TITLE = "Lancerix - Freelancer pazar yeri";
const DEFAULT_DESCRIPTION =
  "Freelancer'lar profil ve referans projeleriyle listelenir. İşine uygun olanı seç, doğrudan ondan teklif iste, sözleşmeyi birlikte hazırlayın.";

/**
 * Fallback only -- every real public page overrides this via pageMetadata()
 * or socialMetadata() in @/lib/seo (see src/app/page.tsx and friends). This
 * exists for the handful of routes that don't call either, most notably the
 * (dashboard) segment, which sets its own `robots: { index: false }` and
 * inherits everything else from here -- harmless on a page nothing should
 * ever link or index.
 */
export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  ...socialMetadata({ title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION }),
};

/**
 * `lang` follows the URL: the public pages have an English mirror under /en
 * and everything else is Turkish. The pathname arrives as the x-pathname
 * header the middleware sets, since a layout cannot read the path any other
 * way. Reading a header makes this layout dynamic, which is why the header is
 * only consulted for this one attribute.
 */
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const pathname = (await headers()).get("x-pathname") ?? "/";
  const consent = parseConsent((await cookies()).get(CONSENT_COOKIE)?.value);

  return (
    <html
      lang={localeFromPath(pathname)}
      suppressHydrationWarning
      className={`${mono.variable} ${jakarta.variable} ${outfit.variable}`}
    >
      <body className="font-sans antialiased">
        {children}
        <CookieConsent initial={consent} />
      </body>
    </html>
  );
}
