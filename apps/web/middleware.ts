import { NextResponse, type NextRequest } from "next/server";
import { getRequestSessionUserId } from "./lib/auth/session";

export async function middleware(request: NextRequest) {
  const userId = await getRequestSessionUserId(request);
  const isDashboard = request.nextUrl.pathname.startsWith("/dashboard");
  const isLogin = request.nextUrl.pathname === "/login";

  if (isDashboard && !userId) return NextResponse.redirect(new URL("/login", request.url));
  if (isLogin && userId) return NextResponse.redirect(new URL("/dashboard", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*", "/login"] };
