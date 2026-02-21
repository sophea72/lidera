import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function MensagensHistoricoPage() {
  const { profile } = await requireAuth();
  if (profile.role !== "admin") {
    return (
      <div className="card text-red-600">Acesso restrito a administradores.</div>
    );
  }

  const supabase = await createClient();
  const { data: messages } = await supabase
    .from("messages")
    .select("id, segment, channel, content, created_at, created_by")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-4">
      <Link href="/app/mensagens" className="text-sm text-lidera-primary hover:underline">← Mensagens</Link>
      <h1 className="text-2xl font-bold text-stone-900">Histórico de campanhas</h1>
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50">
              <tr>
                <th className="px-4 py-3 font-medium text-stone-700">Data</th>
                <th className="px-4 py-3 font-medium text-stone-700">Segmento</th>
                <th className="px-4 py-3 font-medium text-stone-700">Canal</th>
                <th className="px-4 py-3 font-medium text-stone-700">Resumo</th>
              </tr>
            </thead>
            <tbody>
              {(messages || []).map((m) => {
                let summary = "";
                try {
                  const c = typeof m.content === "string" ? JSON.parse(m.content) : m.content;
                  summary = c?.subject || (typeof c === "string" ? c.slice(0, 50) : "");
                } catch {
                  summary = String(m.content).slice(0, 50);
                }
                return (
                  <tr key={m.id} className="border-b border-stone-100">
                    <td className="px-4 py-3 text-stone-600">
                      {new Date(m.created_at).toLocaleString("pt-BR")}
                    </td>
                    <td className="px-4 py-3">{m.segment ?? "—"}</td>
                    <td className="px-4 py-3">{m.channel}</td>
                    <td className="max-w-xs truncate px-4 py-3" title={String(m.content)}>
                      {summary || "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {(!messages || messages.length === 0) && (
          <div className="px-4 py-8 text-center text-stone-500">Nenhuma campanha registrada.</div>
        )}
      </div>
    </div>
  );
}
