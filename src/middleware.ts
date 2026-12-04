import { NextRequest, NextResponse } from "next/server";

const PROTECTED = ["/street", "/cyber"];

function hasValidShape(token: string): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (typeof payload.exp === "number" && payload.exp * 1000 < Date.now()) {
      return false;
    }
    return Boolean(payload.userId);
  } catch {
    return false;
  }
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const needsAuth = PROTECTED.some((p) => pathname.startsWith(p));
  if (!needsAuth) return NextResponse.next();

  const raw = req.cookies.get("signal_token")?.value;
  let token = "";
  if (raw) {
    try {
      token = decodeURIComponent(raw);
    } catch {
      token = "";
    }
  }
  if (!token || !hasValidShape(token)) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirect", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/street/:path*", "/cyber/:path*"],
};
