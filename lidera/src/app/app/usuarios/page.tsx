import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";
import Link from "next/link";

export default async function UsuariosPage() {
  const { profile } = await requireAuth();
  const supabase = await createClient();

  const { data: usuarios, error } = await supabase
    .from("profiles")
    .select("id, nome, email, zona, bairro, role, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="card text-red-600">
        Erro ao carregar usuários: {error.message}
      </div>
    );
  }

  const list = (usuarios || []) as Profile[];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-stone-900">Usuários</h1>
      <p className="text-stone-600">
        Usuários da sua rede (RLS aplicado conforme seu perfil).
      </p>
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50">
              <tr>
                <th className="px-4 py-3 font-medium text-stone-700">Nome</th>
                <th className="px-4 py-3 font-medium text-stone-700">E-mail</th>
                <th className="px-4 py-3 font-medium text-stone-700">Zona</th>
                <th className="px-4 py-3 font-medium text-stone-700">Bairro</th>
                <th className="px-4 py-3 font-medium text-stone-700">Perfil</th>
                <th className="px-4 py-3 font-medium text-stone-700">Cadastro</th>
              </tr>
            </thead>
            <tbody>
              {list.map((u) => (
                <tr key={u.id} className="border-b border-stone-100 hover:bg-stone-50">
                  <td className="px-4 py-3">
                    <Link href={`/app/usuarios/${u.id}`} className="font-medium text-lidera-primary hover:underline">
                      {u.nome}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-stone-600">{u.email}</td>
                  <td className="px-4 py-3">{u.zona ?? "—"}</td>
                  <td className="px-4 py-3">{u.bairro ?? "—"}</td>
                  <td className="px-4 py-3 capitalize">{u.role}</td>
                  <td className="px-4 py-3 text-stone-500">
                    {u.created_at ? new Date(u.created_at).toLocaleDateString("pt-BR") : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {list.length === 0 && (
          <div className="px-4 py-8 text-center text-stone-500">Nenhum usuário na sua rede.</div>
        )}
      </div>
    </div>
  );
}
