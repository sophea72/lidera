import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Acesso restrito a administradores." }, { status: 403 });
  }

  let body: { segment: string; subject: string; body: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo inválido." }, { status: 400 });
  }

  const { segment, subject, body: content } = body;
  if (!segment?.trim() || !subject?.trim() || !content?.trim()) {
    return NextResponse.json({ error: "Preencha segmento, assunto e corpo." }, { status: 400 });
  }

  const { count } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("zona", segment.trim());

  const { error: insertError } = await supabase.from("messages").insert({
    created_by: user.id,
    segment: segment.trim(),
    channel: "email",
    content: JSON.stringify({ subject, body: content }),
  });

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  const resendKey = process.env.RESEND_API_KEY;
  let sent = 0;
  if (resendKey) {
    const { data: recipients } = await supabase
      .from("profiles")
      .select("email")
      .eq("zona", segment.trim())
      .not("email", "is", null);
    const emails = (recipients || []).map((r) => r.email);
    for (const to of emails) {
      try {
        const r = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendKey}`,
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM || "LIDERA <onboarding@resend.dev>",
            to: [to],
            subject,
            text: content,
          }),
        });
        if (r.ok) sent++;
      } catch {
        // skip
      }
    }
  }

  return NextResponse.json({ success: true, sent, total: count ?? 0 });
}
