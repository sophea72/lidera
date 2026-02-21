export type AppRole = "admin" | "coordenador" | "lider" | "membro";
export type GeocodeStatus = "pending" | "ok" | "failed";
export type MessageChannel = "email" | "whatsapp";

export interface Profile {
  id: string;
  role: AppRole;
  nome: string;
  genero: string | null;
  data_nascimento: string | null;
  whatsapp: string | null;
  email: string;
  cpf: string;
  endereco: string | null;
  bairro: string | null;
  zona: string | null;
  cidade: string | null;
  estado: string | null;
  cep: string | null;
  lat: number | null;
  lng: number | null;
  geocode_status: GeocodeStatus | null;
  coordenador_id: string | null;
  lider_id: string | null;
  cadastros_diretos: number;
  lideres_ativos_na_base: number;
  rede_total: number;
  status: string;
  created_at: string;
}

export interface RefLink {
  id: string;
  lider_id: string;
  code: string;
  active: boolean;
  created_at: string;
}

export interface Badge {
  id: string;
  key: string;
  name: string;
  description: string | null;
}

export interface UserBadge {
  user_id: string;
  badge_id: string;
  earned_at: string;
}

export interface Rank {
  id: string;
  key: string;
  name: string;
  min_network: number;
}

export interface Message {
  id: string;
  created_by: string;
  segment: string | null;
  channel: MessageChannel;
  content: string | null;
  created_at: string;
}

export interface RefResolveResult {
  lider_id: string;
  coordenador_id: string | null;
  lider_nome: string;
}
