"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";

type FormData = {
  nome: string;
  whatsapp: string;
  data_nascimento: string;
  endereco: string;
  bairro: string;
  zona: string;
  cidade: string;
  estado: string;
  cep: string;
};

export default function PerfilEditForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<FormData>({
    defaultValues: {
      nome: profile.nome,
      whatsapp: profile.whatsapp ?? "",
      data_nascimento: profile.data_nascimento ? profile.data_nascimento.toString().slice(0, 10) : "",
      endereco: profile.endereco ?? "",
      bairro: profile.bairro ?? "",
      zona: profile.zona ?? "",
      cidade: profile.cidade ?? "Manaus",
      estado: profile.estado ?? "AM",
      cep: profile.cep ?? "",
    },
  });

  async function onSubmit(data: FormData) {
    setMessage(null);
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        nome: data.nome.trim(),
        whatsapp: data.whatsapp.trim() || null,
        data_nascimento: data.data_nascimento || null,
        endereco: data.endereco.trim() || null,
        bairro: data.bairro.trim() || null,
        zona: data.zona.trim() || null,
        cidade: data.cidade.trim() || "Manaus",
        estado: data.estado.trim() || "AM",
        cep: data.cep.trim() || null,
      })
      .eq("id", profile.id);

    if (error) {
      setMessage({ type: "err", text: error.message });
      return;
    }
    setMessage({ type: "ok", text: "Perfil atualizado. Geocodificando endereço em segundo plano." });
    router.refresh();

    fetch("/api/geocode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId: profile.id }),
    }).catch(() => {});
  }

  return (
    <div className="card">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {message && (
          <div className={`rounded-lg p-3 text-sm ${message.type === "ok" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>
            {message.text}
          </div>
        )}
        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">Nome</label>
          <input className="input-field" {...register("nome")} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">WhatsApp</label>
          <input className="input-field" placeholder="(92) 99999-9999" {...register("whatsapp")} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">Data de nascimento</label>
          <input type="date" className="input-field" {...register("data_nascimento")} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">Endereço</label>
          <input className="input-field" {...register("endereco")} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Bairro</label>
            <input className="input-field" {...register("bairro")} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Zona</label>
            <select className="input-field" {...register("zona")}>
              <option value="">—</option>
              <option value="Norte">Norte</option>
              <option value="Sul">Sul</option>
              <option value="Leste">Leste</option>
              <option value="Oeste">Oeste</option>
              <option value="Centro-Sul">Centro-Sul</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Cidade</label>
            <input className="input-field" {...register("cidade")} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Estado</label>
            <input className="input-field" {...register("estado")} />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">CEP</label>
          <input className="input-field" {...register("cep")} />
        </div>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? "Salvando…" : "Salvar"}
        </button>
      </form>
    </div>
  );
}
