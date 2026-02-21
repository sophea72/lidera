import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import type { RefResolveResult } from "@/types/database";

export const dynamic = "force-dynamic";

// Use service role so we can read ref_links and profiles without RLS blocking
function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is required");
  return createClient(url, key);
}

export async function GET(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get("ref");
  if (!ref || ref.length < 3) {
    return NextResponse.json(
      { error: "Código de indicação inválido." },
      { status: 400 }
    );
  }

  try {
    const supabase = getServiceClient();
    const { data: link, error: linkError } = await supabase
      .from("ref_links")
      .select("lider_id")
      .eq("code", ref.trim())
      .eq("active", true)
      .single();

    if (linkError || !link) {
      return NextResponse.json(
        { error: "Link de indicação não encontrado ou inativo." },
        { status: 404 }
      );
    }

    const { data: leader } = await supabase
      .from("profiles")
      .select("id, coordenador_id, nome")
      .eq("id", link.lider_id)
      .single();

    if (!leader) {
      return NextResponse.json(
        { error: "Líder não encontrado." },
        { status: 404 }
      );
    }

    const result: RefResolveResult = {
      lider_id: leader.id,
      coordenador_id: leader.coordenador_id ?? null,
      lider_nome: leader.nome ?? "",
    };
    return NextResponse.json(result);
  } catch (e) {
    console.error("ref/resolve", e);
    return NextResponse.json(
      { error: "Erro ao validar indicação." },
      { status: 500 }
    );
  }
}
