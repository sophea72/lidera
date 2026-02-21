-- LIDERA: RLS + security definer functions

-- Helper: get current user's role (safe for RLS)
CREATE OR REPLACE FUNCTION my_role()
RETURNS app_role AS $$
  SELECT role FROM profiles WHERE id = auth.uid()
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Helper: is current user admin?
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ========== RLS PROFILES ==========
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Select: own profile always
CREATE POLICY "profiles_select_own"
  ON profiles FOR SELECT
  USING (id = auth.uid());

-- Select: admin sees all
CREATE POLICY "profiles_select_admin"
  ON profiles FOR SELECT
  USING (is_admin());

-- Select: coordinator sees network (coordenador_id = me or id = me)
CREATE POLICY "profiles_select_coordenador"
  ON profiles FOR SELECT
  USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'coordenador'
    AND (coordenador_id = auth.uid() OR id = auth.uid())
  );

-- Select: leader sees directs (lider_id = me or id = me)
CREATE POLICY "profiles_select_lider"
  ON profiles FOR SELECT
  USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'lider'
    AND (lider_id = auth.uid() OR id = auth.uid())
  );

-- Insert: only service role or via trigger (auth signup creates profile via API with service role)
-- For signup we use API route with service role; no direct insert from anon.
CREATE POLICY "profiles_insert_own"
  ON profiles FOR INSERT
  WITH CHECK (id = auth.uid());

-- Update: own profile only (limited fields in app)
CREATE POLICY "profiles_update_own"
  ON profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Admin can update any (e.g. role, status)
CREATE POLICY "profiles_update_admin"
  ON profiles FOR UPDATE
  USING (is_admin());

-- ========== RLS REF_LINKS ==========
ALTER TABLE ref_links ENABLE ROW LEVEL SECURITY;

-- Leaders can read their own ref links
CREATE POLICY "ref_links_select_own"
  ON ref_links FOR SELECT
  USING (lider_id = auth.uid());

-- Leaders can insert their own
CREATE POLICY "ref_links_insert_own"
  ON ref_links FOR INSERT
  WITH CHECK (lider_id = auth.uid());

-- Leaders can update their own
CREATE POLICY "ref_links_update_own"
  ON ref_links FOR UPDATE
  USING (lider_id = auth.uid());

-- Admin read all (for resolve we use service role in API)
CREATE POLICY "ref_links_select_admin"
  ON ref_links FOR SELECT
  USING (is_admin());

-- ========== RLS BADGES, USER_BADGES, RANKS ==========
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "badges_select_all" ON badges FOR SELECT USING (true);

ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "user_badges_select_own" ON user_badges FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "user_badges_select_network" ON user_badges FOR SELECT
  USING (
    user_id IN (
      SELECT id FROM profiles WHERE coordenador_id = auth.uid() OR lider_id = auth.uid() OR id = auth.uid()
    )
  );
CREATE POLICY "user_badges_select_admin" ON user_badges FOR SELECT USING (is_admin());

ALTER TABLE ranks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ranks_select_all" ON ranks FOR SELECT USING (true);

-- ========== RLS MESSAGES ==========
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "messages_select_own" ON messages FOR SELECT USING (created_by = auth.uid());
CREATE POLICY "messages_select_admin" ON messages FOR SELECT USING (is_admin());
CREATE POLICY "messages_insert_own" ON messages FOR INSERT WITH CHECK (created_by = auth.uid());
