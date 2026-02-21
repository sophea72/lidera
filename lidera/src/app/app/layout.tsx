import { redirect } from "next/navigation";
import Link from "next/link";
import { requireAuth, canAccessMap, canAccessUsuarios, canAccessCrm, canAccessMensagens } from "@/lib/auth";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireAuth();
  const role = profile.role;

  return (
    <div className="min-h-screen bg-stone-100">
      <header className="sticky top-0 z-10 border-b border-stone-200 bg-white shadow-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <Link href="/app" className="font-bold text-lidera-dark">LIDERA</Link>
          <nav className="flex items-center gap-1">
            <Link
              href="/app"
              className="rounded px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
            >
              Início
            </Link>
            {canAccessMap(role) && (
              <Link
                href="/app/mapa"
                className="rounded px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
              >
                Mapa
              </Link>
            )}
            {canAccessUsuarios(role) && (
              <Link
                href="/app/usuarios"
                className="rounded px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
              >
                Usuários
              </Link>
            )}
            {canAccessCrm(role) && (
              <Link
                href="/app/crm/aniversariantes"
                className="rounded px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
              >
                Aniversariantes
              </Link>
            )}
            {canAccessMensagens(role) && (
              <Link
                href="/app/mensagens"
                className="rounded px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
              >
                Mensagens
              </Link>
            )}
            <Link
              href="/app/perfil"
              className="rounded px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
            >
              Perfil
            </Link>
            <form action="/api/auth/signout" method="post" className="inline">
              <button type="submit" className="rounded px-3 py-2 text-sm text-stone-500 hover:bg-stone-100">
                Sair
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4">{children}</main>
    </div>
  );
}
