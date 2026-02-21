import Link from "next/link";

export default function PrivacidadePage() {
  return (
    <main className="min-h-screen bg-stone-50 p-6">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-bold text-lidera-dark">Política de Privacidade</h1>
        <p className="mt-4 text-stone-600">
          Coloque aqui a política de privacidade do LIDERA. Esta página é um placeholder.
        </p>
        <Link href="/" className="mt-6 inline-block text-lidera-primary hover:underline">← Voltar</Link>
      </div>
    </main>
  );
}
