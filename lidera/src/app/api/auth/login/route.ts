import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const email = formData.get("email") as string | null;
  const password = formData.get("password") as string | null;
  const origin = new URL(request.url).origin;

  if (!email?.trim() || !password) {
    return NextResponse.redirect(new URL("/login?error=missing", origin));
  }

  const redirectTo = new URL("/auth/callback?next=/app", origin);
  const response = NextResponse.redirect(redirectTo, 302);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const supabase = createServerClient(url, anon, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, {
            ...options,
            path: "/",
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
          })
        );
      },
    },
  });

  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    const message =
      error.message === "Invalid login credentials"
        ? "E-mail ou senha incorretos."
        : encodeURIComponent(error.message);
    return NextResponse.redirect(new URL(`/login?error=${message}`, origin));
  }

  return response;
}
