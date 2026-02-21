"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function MensagensClient({ zones }: { zones: string[] }) {
  const router = useRouter();
  const [segment, setSegment] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSendEmail() {
    setMessage(null);
    if (!segment || !subject.trim() || !body.trim()) {
      setMessage({ type: "err", text: "Preencha segmento, assunto e corpo." });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/mensagens/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ segment, subject, body }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "err", text: data.error || "Erro ao enviar." });
        return;
      }
      setMessage({ type: "ok", text: `Registrado. ${data.sent ?? 0} destinatário(s). Configure RESEND_API_KEY para envio real.` });
      setSubject("");
      setBody("");
      router.refresh();
    } catch (e) {
      setMessage({ type: "err", text: "Erro de rede." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-stone-700">Segmento (Zona)</label>
        <select
          className="input-field"
          value={segment}
          onChange={(e) => setSegment(e.target.value)}
        >
          <option value="">— Selecionar —</option>
          {zones.map((z) => (
            <option key={z} value={z}>{z}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-stone-700">Assunto do e-mail</label>
        <input
          className="input-field"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Ex: Aviso importante"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-stone-700">Corpo do e-mail</label>
        <textarea
          className="input-field min-h-[120px]"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Conteúdo da mensagem..."
        />
      </div>
      {message && (
        <div className={`rounded-lg p-3 text-sm ${message.type === "ok" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>
          {message.text}
        </div>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleSendEmail}
          className="btn-primary"
          disabled={loading}
        >
          {loading ? "Enviando…" : "Registrar e enviar e-mail"}
        </button>
        <a href="/app/mensagens/historico" className="btn-secondary">
          Ver histórico
        </a>
      </div>
      <p className="text-xs text-stone-500">
        WhatsApp: use os links na lista de usuários ou aniversariantes. Para envio automático por WhatsApp, integre uma API (ex: WhatsApp Business).
      </p>
    </div>
  );
}
