import { NextRequest, NextResponse } from "next/server";

const LOCALES = ["en", "ne"] as const;

function pickLocale(request: NextRequest): "en" | "ne" {
  const cookieLang = request.cookies.get("ss_lang")?.value;
  if (cookieLang === "en" || cookieLang === "ne") return cookieLang;

  const accept = request.headers.get("accept-language") ?? "";
  if (accept.toLowerCase().includes("ne")) return "ne";
  return "en";
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static assets, PWA files, and Next internals
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/sw.js" ||
    pathname === "/favicon.ico" ||
    /\.[a-zA-Z0-9]+$/.test(pathname)
  ) {
    return NextResponse.next();
  }

  const hasLocale = LOCALES.some(
    (loc) => pathname === `/${loc}` || pathname.startsWith(`/${loc}/`),
  );
  if (hasLocale) return NextResponse.next();

  const locale = pickLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
