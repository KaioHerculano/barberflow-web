import { NextResponse, type NextRequest } from "next/server";
import { sanitizeNextPath } from "@/features/auth/lib/redirect";
import { ACCESS_COOKIE_NAME } from "@/shared/auth/cookies";

const PROTECTED_EXACT_OR_PREFIX = ["/profile", "/loyalty", "/payments/"];
const GUEST_ONLY_PATHS = new Set([
  "/login",
  "/register/customer",
  "/register/owner",
]);

function isProtectedPath(pathname: string): boolean {
  if (
    PROTECTED_EXACT_OR_PREFIX.some(
      (prefix) => pathname === prefix || pathname.startsWith(prefix),
    )
  ) {
    return true;
  }

  return /^\/[^/]+\/(appointments|staff)(\/|$)/.test(pathname);
}

export function middleware(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const accessCookie = request.cookies.get(ACCESS_COOKIE_NAME)?.value;

  if (GUEST_ONLY_PATHS.has(pathname) && accessCookie) {
    const destination =
      pathname === "/login"
        ? sanitizeNextPath(searchParams.get("next"), "/profile")
        : "/profile";
    return NextResponse.redirect(new URL(destination, request.url));
  }

  if (!isProtectedPath(pathname) || accessCookie) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/|models/|images/|draco/).*)",
  ],
};
