import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedPrefixes = ["/dashboard", "/profile", "/events/new", "/deals"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = await getToken({
    req: request,
    secret:
      process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? "chefhosts-dev-secret",
  });
  const isProtected =
    protectedPrefixes.some((prefix) => pathname.startsWith(prefix)) ||
    pathname === "/admin";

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
