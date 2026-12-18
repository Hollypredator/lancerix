import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { env, isSupabaseConfigured } from "@/lib/env";
import type { Database } from "@/lib/supabase/database.types";
import { isProtectedPath } from "@/lib/supabase/protected-paths";

// Everything a visitor without an account may open. A new route folder needs an
// entry here or in protected-paths.ts; PUBLIC_ROUTES in
// src/lib/i18n/config.ts drives the sitemap and hreflang and is separate.
const PUBLIC_ROUTES = [
  "/",
  "/login",
  "/register",
  "/auth",
  "/en",
  "/profile",
  "/freelancerlar",
  "/ajanslar",
  "/sartlar",
  "/kvkk",
  "/cerez-politikasi",
  "/hakkinda",
];

/**
 * The current path, forwarded to the app as a request header so the root
 * layout can set <html lang> from it -- there is no other way to read the
 * pathname from a layout, and the marketing pages exist in two languages under
 * one root layout.
 *
 * Rebuilt on every call rather than snapshotted once, because the Supabase
 * cookie handler below mutates request.cookies (and therefore the cookie
 * header) between calls.
 */
function nextWithPathname(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set("x-pathname", request.nextUrl.pathname);
  return NextResponse.next({ request: { headers } });
}

export async function updateSession(request: NextRequest) {
  // Development-only escape hatch so the app boots before Supabase is wired up.
  // A production build cannot reach this branch: env.ts throws at import time
  // when credentials are missing, so auth can never be silently skipped in prod.
  if (!isSupabaseConfigured) {
    return nextWithPathname(request);
  }

  let response = nextWithPathname(request);

  const supabase = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = nextWithPathname(request);
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // Refreshes the auth token; must run before any redirect decision.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  // Unknown paths are not bounced to /login: they fall through to a real 404.
  if (!user && !isPublic && isProtectedPath(pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}
