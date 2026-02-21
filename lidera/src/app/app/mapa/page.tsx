import { requireAuth } from "@/lib/auth";
import MapClient from "./MapClient";

export default async function MapaPage() {
  await requireAuth();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-stone-900">Mapa — Manaus</h1>
      <p className="text-stone-600">Atualização em tempo real. Os pins representam usuários da sua rede com endereço geocodificado.</p>
      <div className="card overflow-hidden p-0">
        <div className="h-[600px] w-full">
          <MapClient />
        </div>
      </div>
    </div>
  );
}
