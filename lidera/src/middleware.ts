import { NextResponse, type NextRequest } from "next/server";
import { hasSupabaseAuthCookie } from "@/lib/auth-cookie";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const cookies = request.cookies.getAll();
  const hasAuth = hasSupabaseAuthCookie(cookies);

  // Guard: /app requires auth cookie (Edge can only read cookies)
  // Do NOT redirect /login -> /app here: layout requireAuth() may not see session yet,
  // causing redirect /app -> /login and an infinite loop.
  if (pathname.startsWith("/app") && !hasAuth) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
