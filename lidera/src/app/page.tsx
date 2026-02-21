import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-gradient-to-b from-stone-100 to-stone-50 p-6">
      <h1 className="text-4xl font-bold text-lidera-dark">LIDERA</h1>
      <p className="max-w-md text-center text-stone-600">
        Conecte-se à sua rede. Cadastre-se pelo link do seu líder ou faça login.
      </p>
      <div className="flex flex-col gap-4 sm:flex-row">
        <Link href="/login" className="btn-primary text-center">
          Entrar
        </Link>
        <Link href="/cadastro" className="btn-secondary text-center">
          Cadastrar
        </Link>
      </div>
      <div className="mt-8 flex gap-6 text-sm text-stone-500">
        <Link href="/termos" className="hover:text-lidera-primary">Termos</Link>
        <Link href="/privacidade" className="hover:text-lidera-primary">Privacidade</Link>
      </div>
    </main>
  );
}
