import type { NextConfig } from "next";

import { LEGACY_PANEL_REDIRECTS } from "./src/lib/legacy-panel-redirects";

// Profile photos and reference images come from the Supabase Storage bucket
// `profile-media` (public URLs, see src/lib/profile-media.ts).
const supabaseHost = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : null;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  typedRoutes: true,
  // Out-of-scope panel pages (see src/lib/legacy-panel-redirects.ts).
  async redirects() {
    return LEGACY_PANEL_REDIRECTS;
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  // linkinator (DEAD_LINKS check) uses a dynamic
  // `import(\`file://${...}\`)` template literal webpack can't statically
  // analyze ("Module not found: Can't resolve 'file:/'"). Excluding it from
  // the server bundle and letting Node import() it natively at runtime is
  // Next.js's documented fix for this class of non-bundler-friendly
  // server-only package. (Lighthouse was removed 2026-12-14: nothing imported
  // it any more, the PERFORMANCE check measures Web Vitals with Playwright,
  // yet its 18 MB was copied into every function.)
  //
  // @sparticuz/chromium (src/lib/qa/chromium.ts, every check that needs a
  // real browser -- accessibility, performance, visual overflow, form
  // validation, interaction scan) has the same problem in its own words:
  // bundling it relocates its files and breaks its own path to its bin/
  // directory ('The input directory ".../@sparticuz/chromium/bin" does not
  // exist... you must externalize @sparticuz/chromium so it is not
  // relocated' -- its error message names the exact fix). Found 2026-09-09
  // testing the admin free trial: every browser-based module was silently
  // never running in production, only the plain-HTTP ones (dead links, SEO
  // meta) worked.
  //
  // @axe-core/playwright (ACCESSIBILITY) has a different failure mode again:
  // bundled, it produced "page.evaluate: ReferenceError: b is not defined"
  // inside Playwright's own UtilityScript, on the real target site, in
  // production only. Root cause (confirmed against known Playwright issues
  // with the identical signature -- #5395, #17872, both
  // "ReferenceError: <tslib helper> is not defined" at UtilityScript.evaluate):
  // page.evaluate() serializes a function to a string and re-runs it in the
  // browser, so if that function was compiled down to use a tslib helper
  // (__read, __name, ...) for destructuring/spread, minifying it renames
  // that helper -- to a single letter here -- and the stringified version
  // sent to the browser calls a name that only ever existed in the Node
  // module scope, never in the browser. playwright-core itself was already
  // safe (Next.js externalizes it by default); @axe-core/playwright, which
  // builds and evaluates its own complex injected script, was not.
  serverExternalPackages: [
    "chrome-launcher",
    "linkinator",
    "@sparticuz/chromium",
    "@axe-core/playwright",
  ],
  // Vercel's file tracer walks require()/import() statically and never sees
  // the compressed browser archives @sparticuz/chromium opens at runtime
  // from its bin/ directory, so they are included explicitly.
  outputFileTracingIncludes: {
    "/**": ["node_modules/@sparticuz/chromium/bin/**/*"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos" },
      ...(supabaseHost
        ? [
            {
              protocol: "https" as const,
              hostname: supabaseHost,
              pathname: "/storage/v1/object/public/profile-media/**",
            },
          ]
        : []),
    ],
  },
};

export default nextConfig;
