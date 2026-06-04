import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  authSecret,
  authSessionCookieName,
  logAuthDebug,
  useSecureAuthCookies,
} from "@/lib/auth-config";

const protectedPrefixes = ["/dashboard", "/profile", "/events/new", "/deals"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected =
    protectedPrefixes.some((prefix) => pathname.startsWith(prefix)) ||
    pathname === "/admin";

  if (!isProtected) {
    return NextResponse.next();
  }

  if (!authSecret) {
    logAuthDebug("middleware-missing-secret", { pathname });
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const token = await getToken({
    cookieName: authSessionCookieName,
    req: request,
    secret: authSecret,
    secureCookie: useSecureAuthCookies,
  });

  logAuthDebug("middleware-token-check", {
    hasCookie: request.cookies.has(authSessionCookieName),
    hasToken: Boolean(token),
    pathname,
    roles: token?.roles,
    status: token?.status,
  });

  if (isProtected && !token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === "/admin") {
    const roles = Array.isArray(token?.roles) ? token.roles : [];

    if (!roles.includes("ADMIN")) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/profile/:path*", "/events/new", "/deals/:path*", "/admin"],
};
