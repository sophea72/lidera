"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const errorMessage =
    errorParam === "missing"
      ? "Preencha e-mail e senha."
      : errorParam
        ? decodeURIComponent(errorParam)
        : null;

  const {
    register,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const isValid = await trigger();
    if (!isValid) return;
    form.submit();
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-stone-50 p-4">
      <div className="card w-full max-w-md">
        <h1 className="mb-6 text-2xl font-bold text-lidera-dark">Entrar</h1>
        <form
          action="/api/auth/login"
          method="post"
          onSubmit={handleFormSubmit}
          className="flex flex-col gap-4"
        >
          {(errorMessage || errors.email || errors.password) && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {errorMessage ||
                errors.email?.message ||
                errors.password?.message}
            </div>
          )}
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">
              E-mail
            </label>
            <input
              type="email"
              name="email"
              className="input-field"
              placeholder="seu@email.com"
              {...register("email")}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">
              Senha
            </label>
            <input
              type="password"
              name="password"
              className="input-field"
              placeholder="••••••••"
              {...register("password")}
            />
            {errors.password && (
              <p className="mt-1 text-sm text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>
          <button
            type="submit"
            className="btn-primary mt-2"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Entrando…" : "Entrar"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-stone-600">
          Não tem conta?{" "}
          <Link
            href="/cadastro"
            className="font-medium text-lidera-primary hover:underline"
          >
            Cadastrar
          </Link>
        </p>
        <p className="mt-2 text-center">
          <Link href="/" className="text-sm text-stone-500 hover:text-stone-700">
            ← Voltar
          </Link>
        </p>
      </div>
    </main>
  );
}
