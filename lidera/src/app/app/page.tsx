import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function AppDashboardPage() {
  const { profile } = await requireAuth();
  const supabase = await createClient();

  const { count: totalUsuarios } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Olá, {profile.nome}</h1>
        <p className="text-stone-600">Painel LIDERA — {profile.role}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card">
          <p className="text-sm font-medium text-stone-500">Cadastros diretos</p>
          <p className="mt-1 text-2xl font-bold text-lidera-primary">{profile.cadastros_diretos}</p>
        </div>
        <div className="card">
          <p className="text-sm font-medium text-stone-500">Líderes na base</p>
          <p className="mt-1 text-2xl font-bold text-lidera-primary">{profile.lideres_ativos_na_base}</p>
        </div>
        <div className="card">
          <p className="text-sm font-medium text-stone-500">Rede total</p>
          <p className="mt-1 text-2xl font-bold text-lidera-primary">{profile.rede_total}</p>
        </div>
        {profile.role === "admin" && (
          <div className="card">
            <p className="text-sm font-medium text-stone-500">Total usuários</p>
            <p className="mt-1 text-2xl font-bold text-lidera-primary">{totalUsuarios ?? 0}</p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-4">
        <Link href="/app/mapa" className="btn-primary">Ver mapa</Link>
        <Link href="/app/usuarios" className="btn-secondary">Ver usuários</Link>
        <Link href="/app/perfil" className="btn-secondary">Meu perfil</Link>
      </div>
    </div>
  );
}
