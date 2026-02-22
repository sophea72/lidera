/**
 * Supabase stores auth in cookies whose names start with "sb-" and contain "auth".
 * We only check presence in Edge middleware (no JWT validation here).
 */
export function hasSupabaseAuthCookie(cookies: { name: string; value: string }[]): boolean {
  return cookies.some(
    (c) => c.name.startsWith("sb-") && c.name.includes("auth") && c.value?.length > 0
  );
}
