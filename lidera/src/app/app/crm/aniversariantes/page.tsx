import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function AniversariantesPage() {
  await requireAuth();
  const supabase = await createClient();

  const today = new Date();
  const day = today.getDate();
  const month = today.getMonth() + 1;
  const dayStr = String(day).padStart(2, "0");
  const monthStr = String(month).padStart(2, "0");

  const { data: list } = await supabase
    .from("profiles")
    .select("id, nome, data_nascimento, email, whatsapp")
    .not("data_nascimento", "is", null);

  const todayBirthdays = (list || []).filter((p) => {
    if (!p.data_nascimento) return false;
    const d = new Date(p.data_nascimento);
    return d.getDate() === day && d.getMonth() + 1 === month;
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-stone-900">Aniversariantes do dia</h1>
      <p className="text-stone-600">
        {dayStr}/{monthStr} — Parabéns! WhatsApp e e-mail para contato.
      </p>
      <div className="space-y-3">
        {todayBirthdays.length === 0 ? (
          <div className="card text-stone-500">Nenhum aniversariante hoje na sua rede.</div>
        ) : (
          todayBirthdays.map((p) => {
            const wa = p.whatsapp?.replace(/\D/g, "");
            const waLink = wa ? `https://wa.me/55${wa}?text=Feliz%20anivers%C3%A1rio!` : null;
            return (
              <div key={p.id} className="card flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-stone-900">{p.nome}</p>
                  <p className="text-sm text-stone-500">
                    {p.data_nascimento ? new Date(p.data_nascimento).toLocaleDateString("pt-BR", { day: "numeric", month: "long" }) : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  {waLink && (
                    <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn-primary">
                      WhatsApp
                    </a>
                  )}
                  <a href={`mailto:${p.email}?subject=Feliz aniversário!`} className="btn-secondary">
                    E-mail
                  </a>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
