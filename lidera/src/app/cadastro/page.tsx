"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { validateCPF, formatCPF } from "@/lib/cpf";
import type { RefResolveResult } from "@/types/database";

const schema = z.object({
  nome: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
  cpf: z.string().min(11, "CPF inválido").refine((v) => validateCPF(v.replace(/\D/g, "")), "CPF inválido"),
  genero: z.string().optional(),
  data_nascimento: z.string().optional(),
  whatsapp: z.string().optional(),
  endereco: z.string().optional(),
  bairro: z.string().optional(),
  zona: z.string().optional(),
  cidade: z.string().optional(),
  estado: z.string().optional(),
  cep: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function CadastroPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const refCode = searchParams.get("ref");
  const [refData, setRefData] = useState<RefResolveResult | null>(null);
  const [refLoading, setRefLoading] = useState(!!refCode);
  const [refError, setRefError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!refCode) {
      setRefLoading(false);
      return;
    }
    fetch(`/api/ref/resolve?ref=${encodeURIComponent(refCode)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setRefError(data.error);
        } else {
          setRefData(data);
        }
      })
      .catch(() => setRefError("Erro ao validar link."))
      .finally(() => setRefLoading(false));
  }, [refCode]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      cidade: "Manaus",
      estado: "AM",
    },
  });

  async function onSubmit(data: FormData) {
    setSubmitError(null);
    const payload = {
      ...data,
      cpf: data.cpf.replace(/\D/g, ""),
      lider_id: refData?.lider_id ?? undefined,
      coordenador_id: refData?.coordenador_id ?? undefined,
    };
    const res = await fetch("/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      setSubmitError(json.error || "Erro ao cadastrar.");
      return;
    }
    router.push("/login?registered=1");
    router.refresh();
  }

  if (refCode && refLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center p-4">
        <p className="text-stone-600">Validando link de indicação…</p>
      </main>
    );
  }

  if (refCode && refError) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-4">
        <p className="text-center text-red-600">{refError}</p>
        <Link href="/cadastro" className="btn-secondary">Cadastrar sem indicação</Link>
        <Link href="/" className="text-sm text-stone-500">← Voltar</Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-50 py-8 px-4">
      <div className="mx-auto max-w-md">
        <div className="card">
          <h1 className="mb-2 text-2xl font-bold text-lidera-dark">Cadastro</h1>
          {refData && (
            <p className="mb-4 text-sm text-stone-600">
              Indicado por: <strong>{refData.lider_nome}</strong>
            </p>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            {submitError && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {submitError}
              </div>
            )}
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700">Nome *</label>
              <input className="input-field" placeholder="Seu nome" {...register("nome")} />
              {errors.nome && <p className="mt-1 text-sm text-red-600">{errors.nome.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700">E-mail *</label>
              <input type="email" className="input-field" placeholder="seu@email.com" {...register("email")} />
              {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700">Senha *</label>
              <input type="password" className="input-field" placeholder="Mín. 6 caracteres" {...register("password")} />
              {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700">CPF *</label>
              <input
                className="input-field"
                placeholder="000.000.000-00"
                {...register("cpf")}
                onChange={(e) => {
                  const v = formatCPF(e.target.value);
                  e.target.value = v;
                }}
              />
              {errors.cpf && <p className="mt-1 text-sm text-red-600">{errors.cpf.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-stone-700">Gênero</label>
                <select className="input-field" {...register("genero")}>
                  <option value="">—</option>
                  <option value="F">Feminino</option>
                  <option value="M">Masculino</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-stone-700">Nascimento</label>
                <input type="date" className="input-field" {...register("data_nascimento")} />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700">WhatsApp</label>
              <input className="input-field" placeholder="(92) 99999-9999" {...register("whatsapp")} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700">Endereço</label>
              <input className="input-field" placeholder="Rua, número" {...register("endereco")} />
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
              <input className="input-field" placeholder="00000-000" {...register("cep")} />
            </div>
            <button type="submit" className="btn-primary mt-2" disabled={isSubmitting}>
              {isSubmitting ? "Cadastrando…" : "Cadastrar"}
            </button>
          </form>
          <p className="mt-4 text-center text-sm text-stone-600">
            Já tem conta?{" "}
            <Link href="/login" className="font-medium text-lidera-primary hover:underline">Entrar</Link>
          </p>
          <p className="mt-2 text-center">
            <Link href="/" className="text-sm text-stone-500 hover:text-stone-700">← Voltar</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
