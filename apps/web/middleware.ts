import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "./lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  const hasSupabaseConfig = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!hasSupabaseConfig) {
    if (request.nextUrl.pathname.startsWith("/dashboard")) {
      return NextResponse.redirect(new URL("/login?setup=supabase", request.url));
    }
    return NextResponse.next();
  }

  const response = await updateSession(request);
  const supabaseConfigured = true;
  if (supabaseConfigured && request.nextUrl.pathname.startsWith("/dashboard")) {
    // getUser is called in the server page as the authoritative access check.
  }
  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
