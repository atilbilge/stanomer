import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Main platform hostnames that should NOT be rewritten to agency showcase
const MAIN_HOSTNAMES = new Set([
  "stanomer.online",
  "www.stanomer.online",
  "stanomer.com",
  "www.stanomer.com",
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
]);

// Paths that should never be rewritten (API, internal, static, etc.)
const STATIC_OR_SYSTEM_PATHS = [
  "/_next",
  "/api",
  "/images",
  "/favicon.ico",
  "/robots.txt",
  "/sitemap.xml",
  "/track",
];

const HOSTNAME_REGEX =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/;
const SAFE_SLUG_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export async function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // 1. Skip static assets, internal paths, and API routes
  if (STATIC_OR_SYSTEM_PATHS.some((prefix) => pathname.startsWith(prefix))) {
    return NextResponse.next();
  }

  // 2. Allow direct access to agency-panel even on custom domains
  if (pathname.startsWith("/agency-panel")) {
    return NextResponse.next();
  }

  // 3. Determine effective hostname
  // Local dev testing via ?__domain= or x-custom-domain is restricted to non-production
  const isDev = process.env.NODE_ENV !== "production";
  const paramDomain = isDev ? searchParams.get("__domain") : null;
  const headerDomain = isDev ? request.headers.get("x-custom-domain") : null;
  const rawHost =
    paramDomain ||
    headerDomain ||
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "";

  const host = rawHost.toLowerCase().replace(/:\d+$/, "").trim();

  // If host is empty, malformed, or main platform host (or *.vercel.app), allow standard routing
  if (
    !host ||
    host.length > 253 ||
    !HOSTNAME_REGEX.test(host) ||
    MAIN_HOSTNAMES.has(host) ||
    host.endsWith(".vercel.app")
  ) {
    return NextResponse.next();
  }

  // 4. Resolve agency slug for this custom domain
  let agencySlug: string | null = null;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseAnonKey) {
    try {
      // Clean domain for lookup (also check without www)
      const cleanHost = host.replace(/^www\./, "");
      const filter = encodeURIComponent(
        `(color_scheme->>custom_domain.eq.${cleanHost},color_scheme->>custom_domain.eq.${host},color_scheme->>slug.eq.${cleanHost})`
      );

      const res = await fetch(
        `${supabaseUrl}/rest/v1/profiles?select=id,color_scheme&or=${filter}&limit=1`,
        {
          headers: {
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${supabaseAnonKey}`,
          },
          // Cache lookup in Next.js fetch for 30s
          next: { revalidate: 30 },
        }
      );

      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          const scheme = data[0].color_scheme;
          const candidate = scheme?.slug || data[0].id;
          if (typeof candidate === "string" && SAFE_SLUG_REGEX.test(candidate)) {
            agencySlug = candidate;
          }
        }
      }
    } catch (err) {
      console.error("Custom domain middleware lookup error:", err);
    }
  }

  // Fallback for demo or development testing (non-production only)
  if (!agencySlug && isDev) {
    if (
      host === "demo.rs" ||
      host === "kristalnekretnine.rs" ||
      host.includes("demo") ||
      host.includes("kristal")
    ) {
      agencySlug = "demo";
    }
  }

  // 5. If agency slug resolved, rewrite internally to showcase
  if (agencySlug) {
    const rewriteUrl = request.nextUrl.clone();

    // If visiting the root or a sub-path that is not /agencija
    if (pathname === "/" || !pathname.startsWith("/agencija")) {
      rewriteUrl.pathname = `/agencija/${agencySlug}${pathname === "/" ? "" : pathname}`;
    }

    const response = NextResponse.rewrite(rewriteUrl);
    response.headers.set("x-stanomer-custom-domain", host);
    response.headers.set("x-stanomer-agency-slug", agencySlug);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};

