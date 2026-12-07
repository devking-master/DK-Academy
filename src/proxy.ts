import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifyToken } from "@/lib/auth/token";

const PROTECTED = ["/dashboard", "/onboarding", "/admin", "/courses", "/learn", "/profile", "/projects"];
const AUTH_PAGES = ["/login", "/signup", "/forgot-password"];

const matches = (path: string, bases: string[]) =>
  bases.some((b) => path === b || path.startsWith(`${b}/`));

/**
 * Optimistic gate only (fast redirects). Real authorization happens in the
 * Data Access Layer (`requireUser` / `requireAdmin`) next to the data.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await verifyToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (matches(pathname, PROTECTED) && !session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (matches(pathname, AUTH_PAGES) && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
