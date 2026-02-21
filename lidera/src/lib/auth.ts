import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";
import { redirect } from "next/navigation";

export async function getSession() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  return data as Profile | null;
}

export async function requireAuth(): Promise<{ profile: Profile; userId: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  if (!profile) redirect("/login");
  return { profile: profile as Profile, userId: user.id };
}

export function canAccessMap(role: Profile["role"]) {
  return ["admin", "coordenador", "lider"].includes(role);
}

export function canAccessUsuarios(role: Profile["role"]) {
  return ["admin", "coordenador", "lider"].includes(role);
}

export function canAccessCrm(role: Profile["role"]) {
  return ["admin", "coordenador", "lider"].includes(role);
}

export function canAccessMensagens(role: Profile["role"]) {
  return role === "admin";
}
