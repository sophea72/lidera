#!/usr/bin/env node
/**
 * LIDERA seed: creates demo users (admin, coordenador, líderes, membros) and ref_links.
 * Requires: .env.local with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
 *
 * Run: npm run seed   (or node --env-file=.env.local scripts/seed.mjs on Node 20+)
 *
 * All demo passwords: Demo123!
 * Demo ref links: /cadastro?ref=LID1 or /cadastro?ref=LID2
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, "..");

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return false;
  const content = readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);
  for (const line of lines) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m) {
      const key = m[1].trim();
      const value = m[2].trim().replace(/^["']|["']$/g, "").replace(/\r$/, "");
      process.env[key] = value;
    }
  }
  return true;
}

// Load .env.local or .env (from project root) when vars are not set
if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  loadEnvFile(resolve(projectRoot, ".env.local")) || loadEnvFile(resolve(projectRoot, ".env"));
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  console.error("Add them to .env.local or .env in the project root (lidera folder).");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });

const DEMO_PASSWORD = "Demo123!";

// Valid CPFs (unique) for demo users
const CPFS = [
  "11144477735",
  "52998224725",
  "74856931049",
  "48159628006",
  "98137264080",
  "83053868070",
  "45563962005",
  "33948975003",
];

const DEMO_USERS = [
  { email: "admin@lidera.demo", nome: "Admin Demo", role: "admin", cpf: CPFS[0] },
  { email: "coord@lidera.demo", nome: "Maria Coordenadora", role: "coordenador", cpf: CPFS[1] },
  { email: "lider1@lidera.demo", nome: "João Líder Norte", role: "lider", cpf: CPFS[2] },
  { email: "lider2@lidera.demo", nome: "Ana Líder Sul", role: "lider", cpf: CPFS[3] },
  { email: "membro1@lidera.demo", nome: "Carlos Membro", role: "membro", cpf: CPFS[4], liderEmail: "lider1@lidera.demo" },
  { email: "membro2@lidera.demo", nome: "Fernanda Membro", role: "membro", cpf: CPFS[5], liderEmail: "lider1@lidera.demo" },
  { email: "membro3@lidera.demo", nome: "Pedro Membro", role: "membro", cpf: CPFS[6], liderEmail: "lider2@lidera.demo" },
  { email: "membro4@lidera.demo", nome: "Julia Membro", role: "membro", cpf: CPFS[7], liderEmail: "lider2@lidera.demo" },
];

async function createAuthUser(email, password) {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) {
    if (error.message?.includes("already been registered")) {
      const { data: list } = await supabase.auth.admin.listUsers();
      const u = list?.users?.find((x) => x.email === email);
      return { id: u?.id, existing: true };
    }
    throw new Error(`createUser ${email}: ${error.message}`);
  }
  return { id: data.user.id, existing: false };
}

async function ensureProfile({ id, nome, email, cpf, role, coordenador_id = null, lider_id = null }) {
  const { error } = await supabase.from("profiles").upsert(
    {
      id,
      nome,
      email,
      cpf,
      role,
      coordenador_id,
      lider_id,
      status: "active",
    },
    { onConflict: "id" }
  );
  if (error) throw new Error(`profile ${email}: ${error.message}`);
}

async function ensureRefLink(lider_id, code) {
  const { error } = await supabase.from("ref_links").upsert(
    { lider_id, code, active: true },
    { onConflict: "code" }
  );
  if (error) throw new Error(`ref_links ${code}: ${error.message}`);
}

async function main() {
  console.log("LIDERA seed: creating demo users...\n");

  const ids = {};
  const refLinks = [{ liderEmail: "lider1@lidera.demo", code: "LID1" }, { liderEmail: "lider2@lidera.demo", code: "LID2" }];

  for (const u of DEMO_USERS) {
    const { id, existing } = await createAuthUser(u.email, DEMO_PASSWORD);
    ids[u.email] = id;
    if (existing) console.log(`  (existing) ${u.email}`);
    else console.log(`  created   ${u.email}`);
  }

  const coordId = ids["coord@lidera.demo"];
  const lider1Id = ids["lider1@lidera.demo"];
  const lider2Id = ids["lider2@lidera.demo"];

  await ensureProfile({ id: ids["admin@lidera.demo"], ...DEMO_USERS[0], coordenador_id: null, lider_id: null });
  await ensureProfile({ id: coordId, ...DEMO_USERS[1], coordenador_id: null, lider_id: null });
  await ensureProfile({ id: lider1Id, ...DEMO_USERS[2], coordenador_id: coordId, lider_id: null });
  await ensureProfile({ id: lider2Id, ...DEMO_USERS[3], coordenador_id: coordId, lider_id: null });
  await ensureProfile({
    id: ids["membro1@lidera.demo"],
    ...DEMO_USERS[4],
    coordenador_id: coordId,
    lider_id: lider1Id,
  });
  await ensureProfile({
    id: ids["membro2@lidera.demo"],
    ...DEMO_USERS[5],
    coordenador_id: coordId,
    lider_id: lider1Id,
  });
  await ensureProfile({
    id: ids["membro3@lidera.demo"],
    ...DEMO_USERS[6],
    coordenador_id: coordId,
    lider_id: lider2Id,
  });
  await ensureProfile({
    id: ids["membro4@lidera.demo"],
    ...DEMO_USERS[7],
    coordenador_id: coordId,
    lider_id: lider2Id,
  });

  for (const { liderEmail, code } of refLinks) {
    await ensureRefLink(ids[liderEmail], code);
    console.log(`  ref_link  ${code} -> ${liderEmail}`);
  }

  console.log("\nDone. Demo logins (password for all: Demo123!):");
  console.log("  admin@lidera.demo  (admin)");
  console.log("  coord@lidera.demo  (coordenador)");
  console.log("  lider1@lidera.demo / lider2@lidera.demo  (líderes)");
  console.log("  membro1@lidera.demo ... membro4@lidera.demo  (membros)");
  console.log("\nReferral links: /cadastro?ref=LID1  and  /cadastro?ref=LID2");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
