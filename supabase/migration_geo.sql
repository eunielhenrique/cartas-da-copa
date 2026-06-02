-- ============================================================
-- StickTrack — Migration: Geolocalização + Swipes (Tinder Mode)
-- Rodar no Supabase Dashboard → SQL Editor
-- ============================================================

-- 1. Adicionar coordenadas e raio preferido ao perfil
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS lat  DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS lng  DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS geo_radius_km INTEGER NOT NULL DEFAULT 50;

-- Índice para buscas geográficas aproximadas (bounding box)
CREATE INDEX IF NOT EXISTS profiles_geo_idx ON profiles (lat, lng)
  WHERE lat IS NOT NULL AND lng IS NOT NULL;

-- 2. Função haversine para distância em km entre dois pontos
CREATE OR REPLACE FUNCTION haversine_distance(
  lat1 DOUBLE PRECISION,
  lng1 DOUBLE PRECISION,
  lat2 DOUBLE PRECISION,
  lng2 DOUBLE PRECISION
)
RETURNS DOUBLE PRECISION
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  r CONSTANT DOUBLE PRECISION := 6371.0; -- raio da Terra em km
  dlat DOUBLE PRECISION;
  dlng DOUBLE PRECISION;
  a    DOUBLE PRECISION;
BEGIN
  dlat := RADIANS(lat2 - lat1);
  dlng := RADIANS(lng2 - lng1);
  a := SIN(dlat/2)^2 + COS(RADIANS(lat1)) * COS(RADIANS(lat2)) * SIN(dlng/2)^2;
  RETURN r * 2 * ASIN(SQRT(a));
END;
$$;

-- 3. Tabela de swipes (like / skip)
CREATE TABLE IF NOT EXISTS swipes (
  id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  swiper_id  UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  swiped_id  UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  action     TEXT NOT NULL CHECK (action IN ('like', 'skip')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE (swiper_id, swiped_id)
);

CREATE INDEX IF NOT EXISTS swipes_swiper_idx ON swipes (swiper_id);
CREATE INDEX IF NOT EXISTS swipes_swiped_idx ON swipes (swiped_id);
CREATE INDEX IF NOT EXISTS swipes_action_idx ON swipes (swiper_id, action);

-- 4. RLS para swipes
ALTER TABLE swipes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "ver_proprios_swipes" ON swipes
  FOR SELECT USING (auth.uid() = swiper_id);

CREATE POLICY "inserir_proprio_swipe" ON swipes
  FOR INSERT WITH CHECK (auth.uid() = swiper_id);

CREATE POLICY "atualizar_proprio_swipe" ON swipes
  FOR UPDATE USING (auth.uid() = swiper_id);

-- 5. Função de descoberta: retorna usuários compatíveis dentro do raio
CREATE OR REPLACE FUNCTION discover_users(
  p_user_id   UUID,
  p_lat       DOUBLE PRECISION,
  p_lng       DOUBLE PRECISION,
  p_radius_km DOUBLE PRECISION DEFAULT 50,
  p_limit     INTEGER DEFAULT 20
)
RETURNS TABLE (
  user_id      UUID,
  display_name TEXT,
  username     TEXT,
  avatar_url   TEXT,
  city         TEXT,
  neighborhood TEXT,
  distance_km  DOUBLE PRECISION,
  i_give       BIGINT,
  i_receive    BIGINT,
  score        BIGINT,
  stickers_i_give    TEXT[],
  stickers_i_receive TEXT[]
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  WITH
  -- Figurinhas que o usuário alvo precisa e eu tenho duplicada
  give_counts AS (
    SELECT
      us_other.user_id,
      COUNT(*) AS cnt,
      ARRAY_AGG(s.code ORDER BY s.code) AS codes
    FROM user_stickers us_me
    JOIN user_stickers us_other ON us_me.sticker_id = us_other.sticker_id
    JOIN stickers s ON s.id = us_me.sticker_id
    WHERE us_me.user_id = p_user_id
      AND us_me.status = 'duplicate'
      AND us_other.status = 'need'
      AND us_other.user_id != p_user_id
    GROUP BY us_other.user_id
  ),
  -- Figurinhas que eu preciso e o usuário alvo tem duplicada
  receive_counts AS (
    SELECT
      us_other.user_id,
      COUNT(*) AS cnt,
      ARRAY_AGG(s.code ORDER BY s.code) AS codes
    FROM user_stickers us_me
    JOIN user_stickers us_other ON us_me.sticker_id = us_other.sticker_id
    JOIN stickers s ON s.id = us_me.sticker_id
    WHERE us_me.user_id = p_user_id
      AND us_me.status = 'need'
      AND us_other.status = 'duplicate'
      AND us_other.user_id != p_user_id
    GROUP BY us_other.user_id
  )
  SELECT
    p.id                                              AS user_id,
    p.display_name,
    p.username,
    p.avatar_url,
    p.city,
    p.neighborhood,
    ROUND(haversine_distance(p_lat, p_lng, p.lat, p.lng)::NUMERIC, 1)::DOUBLE PRECISION AS distance_km,
    COALESCE(g.cnt, 0)                               AS i_give,
    COALESCE(r.cnt, 0)                               AS i_receive,
    COALESCE(g.cnt, 0) + COALESCE(r.cnt, 0)          AS score,
    COALESCE(g.codes, ARRAY[]::TEXT[])               AS stickers_i_give,
    COALESCE(r.codes, ARRAY[]::TEXT[])               AS stickers_i_receive
  FROM profiles p
  LEFT JOIN give_counts    g ON g.user_id = p.id
  LEFT JOIN receive_counts r ON r.user_id = p.id
  WHERE p.id != p_user_id
    AND p.is_public = true
    AND p.lat IS NOT NULL
    AND p.lng IS NOT NULL
    AND haversine_distance(p_lat, p_lng, p.lat, p.lng) <= p_radius_km
    -- Excluir usuários já swipados
    AND NOT EXISTS (
      SELECT 1 FROM swipes sw
      WHERE sw.swiper_id = p_user_id AND sw.swiped_id = p.id
    )
    -- Pelo menos 1 figurinha em comum
    AND (COALESCE(g.cnt, 0) + COALESCE(r.cnt, 0)) > 0
  ORDER BY score DESC, distance_km ASC
  LIMIT p_limit;
END;
$$;
