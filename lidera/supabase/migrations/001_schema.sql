-- LIDERA: Core schema
-- Run this in Supabase SQL Editor (or via supabase db push)

-- Role enum
CREATE TYPE app_role AS ENUM ('admin', 'coordenador', 'lider', 'membro');

-- Geocode status for retry jobs
CREATE TYPE geocode_status AS ENUM ('pending', 'ok', 'failed');

-- ========== PROFILES (1 row per user, id = auth.users.id) ==========
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'membro',
  nome text NOT NULL,
  genero text,
  data_nascimento date,
  whatsapp text,
  email text NOT NULL,
  cpf text UNIQUE NOT NULL,
  -- address
  endereco text,
  bairro text,
  zona text,
  cidade text DEFAULT 'Manaus',
  estado text DEFAULT 'AM',
  cep text,
  lat numeric,
  lng numeric,
  geocode_status geocode_status DEFAULT 'pending',
  -- hierarchy
  coordenador_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  lider_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  -- counters (cache for gamification)
  cadastros_diretos int NOT NULL DEFAULT 0,
  lideres_ativos_na_base int NOT NULL DEFAULT 0,
  rede_total int NOT NULL DEFAULT 0,
  -- validation
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'suspended')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- (cpf uniqueness is already enforced by UNIQUE on the column above)
CREATE INDEX profiles_coordenador_id ON profiles(coordenador_id);
CREATE INDEX profiles_lider_id ON profiles(lider_id);
CREATE INDEX profiles_zona ON profiles(zona);
CREATE INDEX profiles_bairro ON profiles(bairro);
CREATE INDEX profiles_created_at ON profiles(created_at);

-- ========== REF LINKS (referral codes for leaders) ==========
CREATE TABLE ref_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lider_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  code text UNIQUE NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- (code uniqueness is already enforced by UNIQUE on the column above)
CREATE INDEX ref_links_lider_id ON ref_links(lider_id);

-- ========== BADGES ==========
CREATE TABLE badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  name text NOT NULL,
  description text
);

INSERT INTO badges (key, name, description) VALUES
  ('lider_master', 'Líder Master', '50 cadastros diretos validados'),
  ('coord_master', 'Coordenador Master', '20 líderes ativos na base');

-- ========== USER BADGES ==========
CREATE TABLE user_badges (
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  badge_id uuid NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  earned_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, badge_id)
);

-- ========== RANKS ==========
CREATE TABLE ranks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  name text NOT NULL,
  min_network int NOT NULL
);

INSERT INTO ranks (key, name, min_network) VALUES
  ('prata', 'Prata', 10),
  ('ouro', 'Ouro', 50),
  ('diamante', 'Diamante', 200);

-- ========== MESSAGES (campaign audit) ==========
CREATE TABLE messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  segment text,
  channel text NOT NULL CHECK (channel IN ('email', 'whatsapp')),
  content text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX messages_created_by ON messages(created_by);
CREATE INDEX messages_created_at ON messages(created_at);

-- ========== TRIGGER: inherit coordenador_id from leader ==========
CREATE OR REPLACE FUNCTION set_coordenador_from_lider()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.lider_id IS NOT NULL AND NEW.coordenador_id IS NULL THEN
    SELECT coordenador_id INTO NEW.coordenador_id
    FROM profiles WHERE id = NEW.lider_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER tr_profiles_inherit_coordenador
  BEFORE INSERT ON profiles
  FOR EACH ROW
  EXECUTE PROCEDURE set_coordenador_from_lider();

-- ========== TRIGGER: update leader/coord counters on new profile ==========
CREATE OR REPLACE FUNCTION update_network_counters()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.lider_id IS NOT NULL THEN
    UPDATE profiles SET cadastros_diretos = cadastros_diretos + 1 WHERE id = NEW.lider_id;
  END IF;
  IF NEW.coordenador_id IS NOT NULL AND NEW.coordenador_id != NEW.lider_id THEN
    UPDATE profiles SET rede_total = rede_total + 1 WHERE id = NEW.coordenador_id;
  END IF;
  IF NEW.lider_id IS NOT NULL THEN
    UPDATE profiles p SET rede_total = rede_total + 1 WHERE p.id = NEW.lider_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER tr_profiles_network_counters
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE PROCEDURE update_network_counters();

-- ========== TRIGGER: update lideres_ativos_na_base for coordinator ==========
CREATE OR REPLACE FUNCTION update_lideres_ativos()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.role = 'lider' AND NEW.coordenador_id IS NOT NULL THEN
    UPDATE profiles SET lideres_ativos_na_base = lideres_ativos_na_base + 1
    WHERE id = NEW.coordenador_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER tr_profiles_lideres_ativos
  AFTER INSERT ON profiles
  FOR EACH ROW
  WHEN (NEW.role = 'lider')
  EXECUTE PROCEDURE update_lideres_ativos();
