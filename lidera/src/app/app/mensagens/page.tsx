import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import MensagensClient from "./MensagensClient";

export default async function MensagensPage() {
  const { profile } = await requireAuth();
  if (profile.role !== "admin") {
    return (
      <div className="card text-red-600">
        Acesso restrito a administradores.
      </div>
    );
  }

  const supabase = await createClient();
  const { data: zones } = await supabase
    .from("profiles")
    .select("zona")
    .not("zona", "is", null);
  const zonesList = [...new Set((zones || []).map((z) => z.zona).filter(Boolean))] as string[];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-stone-900">Mensagens em massa</h1>
      <p className="text-stone-600">
        Envie e-mail por segmento (zona). Todas as ações são registradas no histórico.
      </p>
      <MensagensClient zones={zonesList} />
    </div>
  );
}
