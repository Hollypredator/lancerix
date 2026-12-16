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
