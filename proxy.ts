import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Dutch is the default language and has no prefix in its address (/prijzen).
// English keeps /en. Internally every page lives under /[lang], so Dutch is rewritten to /nl.
// The dashboard is for signed-in users only: without a session cookie you go to the sign-up page.
// This is only a quick check; every page and API route checks the session itself.
const defaultLocale = "nl";

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const first = pathname.split("/")[1];

  // /nl/prijzen -> /prijzen
  if (first === defaultLocale) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(defaultLocale.length + 1) || "/";
    return NextResponse.redirect(url);
  }

  const english = first === "en";
  const path = english ? pathname.slice(3) || "/" : pathname;
  if ((path === "/dashboard" || path.startsWith("/dashboard/")) && !getSessionCookie(request)) {
    const signUp = request.nextUrl.clone();
    signUp.pathname = `${english ? "/en" : ""}/aanmelden`;
    signUp.search = "";
    signUp.searchParams.set("redirect_url", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(signUp);
  }

  if (english) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Not for the API, Next's own files, the short demo links (/d/...), the embedded widget (/embed/...) and files with an extension.
  matcher: ["/((?!api/|_next|d/|embed/|.*\\..*).*)"],
};
