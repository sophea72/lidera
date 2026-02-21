import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { validateCPF } from "@/lib/cpf";

function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is required");
  return createClient(url, key);
}

interface SignupBody {
  email: string;
  password: string;
  nome: string;
  cpf: string;
  genero?: string;
  data_nascimento?: string;
  whatsapp?: string;
  endereco?: string;
  bairro?: string;
  zona?: string;
  cidade?: string;
  estado?: string;
  cep?: string;
  lider_id?: string;
  coordenador_id?: string;
}

export async function POST(request: NextRequest) {
  let body: SignupBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo inválido." }, { status: 400 });
  }

  const { email, password, nome, cpf } = body;
  if (!email?.trim() || !password || !nome?.trim() || !cpf?.trim()) {
    return NextResponse.json(
      { error: "Preencha email, senha, nome e CPF." },
      { status: 400 }
    );
  }

  const cpfDigits = cpf.replace(/\D/g, "");
  if (!validateCPF(cpfDigits)) {
    return NextResponse.json(
      { error: "CPF inválido." },
      { status: 400 }
    );
  }

  const supabase = getServiceClient();

  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: email.trim(),
    password,
    email_confirm: true,
  });

  if (authError) {
    if (authError.message.includes("already registered")) {
      return NextResponse.json(
        { error: "Este e-mail já está cadastrado." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: authError.message || "Erro ao criar usuário." },
      { status: 400 }
    );
  }

  const userId = authData.user?.id;
  if (!userId) {
    return NextResponse.json(
      { error: "Erro ao criar usuário." },
      { status: 500 }
    );
  }

  const { error: profileError } = await supabase.from("profiles").insert({
    id: userId,
    role: "membro",
    nome: nome.trim(),
    cpf: cpfDigits,
    email: email.trim(),
    genero: body.genero?.trim() || null,
    data_nascimento: body.data_nascimento || null,
    whatsapp: body.whatsapp?.trim() || null,
    endereco: body.endereco?.trim() || null,
    bairro: body.bairro?.trim() || null,
    zona: body.zona?.trim() || null,
    cidade: body.cidade?.trim() || "Manaus",
    estado: body.estado?.trim() || "AM",
    cep: body.cep?.trim() || null,
    lider_id: body.lider_id || null,
    coordenador_id: body.coordenador_id || null,
  });

  if (profileError) {
    if (profileError.code === "23505" && profileError.message.includes("cpf")) {
      return NextResponse.json(
        { error: "CPF já cadastrado. Verifique ou fale com o suporte." },
        { status: 409 }
      );
    }
    console.error("profile insert", profileError);
    return NextResponse.json(
      { error: "Erro ao criar perfil. Tente novamente." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    userId,
    message: "Cadastro realizado. Faça login.",
  });
}
