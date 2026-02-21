import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is required");
  return createClient(url, key);
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Geocoding não configurado." },
      { status: 503 }
    );
  }

  let body: { profileId: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo inválido." }, { status: 400 });
  }

  const { profileId } = body;
  if (!profileId) {
    return NextResponse.json({ error: "profileId obrigatório." }, { status: 400 });
  }

  const supabase = getServiceClient();
  const { data: profile, error: fetchError } = await supabase
    .from("profiles")
    .select("id, endereco, bairro, cidade, estado, cep")
    .eq("id", profileId)
    .single();

  if (fetchError || !profile) {
    return NextResponse.json({ error: "Perfil não encontrado." }, { status: 404 });
  }

  const parts = [
    profile.endereco,
    profile.bairro,
    profile.cidade,
    profile.estado,
    profile.cep,
  ].filter(Boolean);
  const address = parts.join(", ");
  if (!address.trim()) {
    return NextResponse.json(
      { error: "Endereço incompleto para geocoding." },
      { status: 400 }
    );
  }

  const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
  url.searchParams.set("address", address);
  url.searchParams.set("key", apiKey);
  url.searchParams.set("region", "br");

  const res = await fetch(url.toString());
  const data = await res.json();

  if (data.status !== "OK" || !data.results?.[0]) {
    await supabase
      .from("profiles")
      .update({ geocode_status: "failed" })
      .eq("id", profileId);
    return NextResponse.json(
      { error: "Endereço não encontrado.", lat: null, lng: null },
      { status: 200 }
    );
  }

  const { lat, lng } = data.results[0].geometry.location;
  const { error: updateError } = await supabase
    .from("profiles")
    .update({
      lat,
      lng,
      geocode_status: "ok",
    })
    .eq("id", profileId);

  if (updateError) {
    return NextResponse.json(
      { error: "Erro ao salvar coordenadas." },
      { status: 500 }
    );
  }

  return NextResponse.json({ lat, lng });
}
