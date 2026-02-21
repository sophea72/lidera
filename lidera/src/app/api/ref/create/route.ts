import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { randomBytes } from "crypto";

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "lider" && profile?.role !== "coordenador") {
    return NextResponse.json({ error: "Apenas líderes e coordenadores podem criar link." }, { status: 403 });
  }

  const code = randomBytes(4).toString("hex");
  const { data: existing } = await supabase
    .from("ref_links")
    .select("id")
    .eq("lider_id", user.id)
    .eq("active", true)
    .limit(1)
    .single();

  if (existing) {
    const { data: link } = await supabase
      .from("ref_links")
      .select("code")
      .eq("id", existing.id)
      .single();
    return NextResponse.json({ code: link?.code ?? code, created: false });
  }

  const { error } = await supabase.from("ref_links").insert({
    lider_id: user.id,
    code,
    active: true,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ code, created: true });
}
