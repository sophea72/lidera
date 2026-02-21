import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function UsuarioDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { profile: me } = await requireAuth();
  const { id } = await params;
  const supabase = await createClient();

  const { data: user, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !user) notFound();

  const whatsappLink = user.whatsapp
    ? `https://wa.me/55${user.whatsapp.replace(/\D/g, "")}`
    : null;

  return (
    <div className="space-y-4">
      <Link href="/app/usuarios" className="text-sm text-lidera-primary hover:underline">← Usuários</Link>
      <div className="card">
        <h1 className="text-xl font-bold text-stone-900">{user.nome}</h1>
        <p className="text-stone-600">{user.email}</p>
        <dl className="mt-4 grid gap-2 sm:grid-cols-2">
          <dt className="text-sm text-stone-500">CPF</dt>
          <dd className="text-stone-700">{user.cpf}</dd>
          <dt className="text-sm text-stone-500">Zona</dt>
          <dd>{user.zona ?? "—"}</dd>
          <dt className="text-sm text-stone-500">Bairro</dt>
          <dd>{user.bairro ?? "—"}</dd>
          <dt className="text-sm text-stone-500">Endereço</dt>
          <dd>{user.endereco ?? "—"}</dd>
          <dt className="text-sm text-stone-500">Nascimento</dt>
          <dd>{user.data_nascimento ? new Date(user.data_nascimento).toLocaleDateString("pt-BR") : "—"}</dd>
        </dl>
        <div className="mt-4 flex gap-2">
          {whatsappLink && (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              WhatsApp
            </a>
          )}
          <a href={`mailto:${user.email}`} className="btn-secondary">
            E-mail
          </a>
        </div>
      </div>
    </div>
  );
}
