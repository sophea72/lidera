-- Award badges when counters reach thresholds (run after insert/update of profiles counters)

CREATE OR REPLACE FUNCTION maybe_award_badges()
RETURNS TRIGGER AS $$
DECLARE
  bid uuid;
BEGIN
  -- Líder Master: 50 cadastros diretos
  IF NEW.role = 'lider' AND NEW.cadastros_diretos >= 50 THEN
    SELECT id INTO bid FROM badges WHERE key = 'lider_master' LIMIT 1;
    IF bid IS NOT NULL THEN
      INSERT INTO user_badges (user_id, badge_id)
      VALUES (NEW.id, bid)
      ON CONFLICT (user_id, badge_id) DO NOTHING;
    END IF;
  END IF;

  -- Coordenador Master: 20 líderes ativos na base
  IF NEW.role = 'coordenador' AND NEW.lideres_ativos_na_base >= 20 THEN
    SELECT id INTO bid FROM badges WHERE key = 'coord_master' LIMIT 1;
    IF bid IS NOT NULL THEN
      INSERT INTO user_badges (user_id, badge_id)
      VALUES (NEW.id, bid)
      ON CONFLICT (user_id, badge_id) DO NOTHING;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER tr_profiles_maybe_award_badges
  AFTER INSERT OR UPDATE OF cadastros_diretos, lideres_ativos_na_base ON profiles
  FOR EACH ROW
  EXECUTE PROCEDURE maybe_award_badges();
