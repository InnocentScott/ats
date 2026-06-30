import { NextRequest, NextResponse } from "next/server";

const ACCESS_COOKIE = "access_token";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasToken = Boolean(req.cookies.get(ACCESS_COOKIE)?.value);

  // Guard the dashboard: unauthenticated users go to /login with a return path.
  if (pathname.startsWith("/dashboard")) {
    if (!hasToken) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
  }

  // Authenticated users skip the auth screens.
  if ((pathname === "/login" || pathname === "/register") && hasToken) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
