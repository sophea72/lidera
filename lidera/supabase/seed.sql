-- LIDERA: Seed data (reference / static)
-- Run this AFTER 001_schema.sql. Badges and ranks are already in 001_schema.sql.
-- For demo USERS (admin, coordenador, líderes, membros) run: npm run seed

-- Optional: zones of Manaus for consistent dropdowns (if you add a zonas table later)
-- CREATE TABLE IF NOT EXISTS zonas_manaus (nome text PRIMARY KEY);
-- INSERT INTO zonas_manaus (nome) VALUES ('Norte'), ('Sul'), ('Leste'), ('Oeste'), ('Centro-Sul')
--   ON CONFLICT (nome) DO NOTHING;

-- No extra reference data required; badges and ranks are in 001_schema.sql.
