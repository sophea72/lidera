"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function RefLinkBlock({ userId }: { userId: string }) {
  const [code, setCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCode = () => {
    const supabase = createClient();
    supabase
      .from("ref_links")
      .select("code")
      .eq("lider_id", userId)
      .eq("active", true)
      .limit(1)
      .single()
      .then(({ data }) => {
        if (data?.code) setCode(data.code);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchCode();
  }, [userId]);

  async function createLink() {
    setLoading(true);
    const res = await fetch("/api/ref/create", { method: "POST" });
    const data = await res.json();
    if (data.code) {
      setCode(data.code);
    }
    setLoading(false);
  }

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  const fullLink = code ? `${baseUrl}/cadastro?ref=${encodeURIComponent(code)}` : "";

  return (
    <div className="card">
      <h2 className="mb-4 font-semibold text-stone-800">Link de indicação</h2>
      {loading ? (
        <p className="text-stone-500">Carregando…</p>
      ) : fullLink ? (
        <div className="space-y-2">
          <p className="text-sm text-stone-600">Compartilhe este link para cadastrar pessoas na sua rede:</p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              readOnly
              value={fullLink}
              className="input-field flex-1 min-w-0 text-sm"
            />
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(fullLink)}
              className="btn-secondary whitespace-nowrap"
            >
              Copiar
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-stone-500">Você ainda não tem um link de indicação.</p>
          <button type="button" onClick={createLink} className="btn-primary" disabled={loading}>
            Gerar link
          </button>
        </div>
      )}
    </div>
  );
}
