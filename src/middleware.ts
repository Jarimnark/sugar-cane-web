import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { contentSecurityPolicy } from "@/lib/csp";

const PROTECTED = ["/games/new", "/games/mine", "/my-list", "/settings", "/first-time"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED.some((p) => pathname.startsWith(p));
  if (isProtected && !request.cookies.get("session_id")) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Next.js reads the nonce from the request's CSP header and puts it on the scripts it renders.
  const nonce = btoa(crypto.randomUUID());
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0] ?? request.nextUrl.protocol.replace(":", "");
  const csp = await contentSecurityPolicy(nonce, proto === "https");
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  // Node runtime so UMAMI_SCRIPT_URL is read from the container env at request time.
  runtime: "nodejs",
  // Pages only: skip the API proxy, Next.js assets and files with an extension.
  matcher: ["/((?!api/|_next/static|_next/image|.*\\.[a-zA-Z0-9]+$).*)"],
};
