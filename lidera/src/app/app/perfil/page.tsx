import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import RefLinkBlock from "./RefLinkBlock";

export default async function PerfilPage() {
  const { profile } = await requireAuth();
  const supabase = await createClient();

  const { data: userBadges } = await supabase
    .from("user_badges")
    .select("badge_id, earned_at, badges(key, name)")
    .eq("user_id", profile.id);

  const { data: ranks } = await supabase.from("ranks").select("key, name, min_network").order("min_network", { ascending: false });
  const myRank = (ranks || []).find((r) => profile.rede_total >= r.min_network) ?? null;

  const badgesWithNames = (userBadges || []).map((ub: { badge_id: string; earned_at: string; badges: { key: string; name: string } | null }) => ({
    name: ub.badges?.name ?? "Badge",
    earned_at: ub.earned_at,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-900">Meu perfil</h1>

      <div className="card">
        <h2 className="mb-4 font-semibold text-stone-800">Dados pessoais</h2>
        <dl className="grid gap-2 sm:grid-cols-2">
          <dt className="text-sm text-stone-500">Nome</dt>
          <dd>{profile.nome}</dd>
          <dt className="text-sm text-stone-500">E-mail</dt>
          <dd>{profile.email}</dd>
          <dt className="text-sm text-stone-500">CPF</dt>
          <dd>{profile.cpf}</dd>
          <dt className="text-sm text-stone-500">WhatsApp</dt>
          <dd>{profile.whatsapp ?? "—"}</dd>
          <dt className="text-sm text-stone-500">Nascimento</dt>
          <dd>{profile.data_nascimento ? new Date(profile.data_nascimento).toLocaleDateString("pt-BR") : "—"}</dd>
          <dt className="text-sm text-stone-500">Zona / Bairro</dt>
          <dd>{[profile.zona, profile.bairro].filter(Boolean).join(" · ") || "—"}</dd>
          <dt className="text-sm text-stone-500">Endereço</dt>
          <dd>{profile.endereco ?? "—"}</dd>
        </dl>
        <p className="mt-4">
          <Link href="/app/perfil/editar" className="text-sm text-lidera-primary hover:underline">Editar perfil</Link>
        </p>
      </div>

      {(profile.role === "lider" || profile.role === "coordenador") && (
        <RefLinkBlock userId={profile.id} />
      )}

      <div className="card">
        <h2 className="mb-4 font-semibold text-stone-800">Métricas</h2>
        <div className="flex flex-wrap gap-6">
          <div>
            <p className="text-sm text-stone-500">Cadastros diretos</p>
            <p className="text-2xl font-bold text-lidera-primary">{profile.cadastros_diretos}</p>
          </div>
          <div>
            <p className="text-sm text-stone-500">Líderes na base</p>
            <p className="text-2xl font-bold text-lidera-primary">{profile.lideres_ativos_na_base}</p>
          </div>
          <div>
            <p className="text-sm text-stone-500">Rede total</p>
            <p className="text-2xl font-bold text-lidera-primary">{profile.rede_total}</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="mb-4 font-semibold text-stone-800">Conquistas</h2>
        {myRank && (
          <p className="text-stone-700">
            Rank atual: <strong>{myRank.name}</strong> (rede ≥ {myRank.min_network})
          </p>
        )}
        {badgesWithNames.length > 0 ? (
          <ul className="mt-2 space-y-1">
            {badgesWithNames.map((b, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="text-lg">🏅</span>
                <span>{b.name}</span>
                <span className="text-sm text-stone-500">
                  — {new Date(b.earned_at).toLocaleDateString("pt-BR")}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-stone-500">Nenhum badge ainda. Cadastre pessoas e suba na rede para conquistar.</p>
        )}
      </div>
    </div>
  );
}
