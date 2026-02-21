import { requireAuth } from "@/lib/auth";
import Link from "next/link";
import PerfilEditForm from "./PerfilEditForm";

export default async function PerfilEditarPage() {
  const { profile } = await requireAuth();
  return (
    <div className="space-y-4">
      <Link href="/app/perfil" className="text-sm text-lidera-primary hover:underline">← Perfil</Link>
      <h1 className="text-2xl font-bold text-stone-900">Editar perfil</h1>
      <PerfilEditForm profile={profile} />
    </div>
  );
}
