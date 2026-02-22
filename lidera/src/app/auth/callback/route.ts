import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

/**
 * Auth callback: after login, redirect here first so the browser sends
 * the session cookie on this request, then we redirect to /app.
 * This avoids /app loading before the cookie is sent.
 */
export async function GET(request: NextRequest) {
  const next = request.nextUrl.searchParams.get("next") || "/app";
  const origin = request.nextUrl.origin;
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (session?.user) {
    return NextResponse.redirect(new URL(next, origin));
  }
  return NextResponse.redirect(new URL("/login", origin));
}
