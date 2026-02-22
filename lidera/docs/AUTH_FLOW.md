# LIDERA – Auth flow (why login opens /app)

## Root cause of “first page not opened after login”

The app had **two different login flows** at once:

1. **Login page (wrong)** – Client-side: `signInWithPassword()` in the browser → `router.push("/app")`.  
   The session was stored only in the browser. The **server** often did not see it on the next request (cookie timing / RSC), so `requireAuth()` redirected back to `/login` or the app didn’t load.

2. **Login API (correct)** – Form POST to `/api/auth/login` → server sets **Set-Cookie** on the response and redirects to `/auth/callback` → then to `/app`.  
   The cookie is set by the **server** on the same response that does the redirect, so the next request (GET /app) always sends it and the app loads.

The login **page** was using (1). It is now fixed to use (2).

## Current flow (after fix)

1. User submits the form on `/login`.
2. Form **POST** to `/api/auth/login` (no client-side `signInWithPassword`).
3. Server: `signInWithPassword` → gets session → **setAll** cookies on the **redirect response** (path `/`, httpOnly, sameSite lax).
4. Server responds **302** to `/auth/callback?next=/app` with **Set-Cookie**.
5. Browser stores cookies and requests **GET** `/auth/callback?next=/app` (with Cookie).
6. Callback route: server reads session → **302** to `/app`.
7. Browser requests **GET** `/app` (with Cookie).
8. Middleware: sees `sb-*-auth` cookie → allows. `updateSession` runs (refresh token).
9. Layout: `requireAuth()` → `getUser()` sees session → app renders.

## Versions (no mismatch)

- **next**: `15.3.6` (patched, exact)
- **@supabase/ssr**: `0.8.0` (exact)
- **@supabase/supabase-js**: `2.49.0` (exact)

Use a **clean install** if you had issues:

```bash
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json
npm install
```

Then restart dev and clear site data for `http://localhost:9000` before testing login again.
