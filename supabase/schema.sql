-- ============================================================
-- StickTrack — Schema PostgreSQL para Supabase
-- Copa do Mundo 2026 — Plataforma de trocas de figurinhas
-- ============================================================

-- 1. EXTENSÕES
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUM
-- ============================================================
CREATE TYPE sticker_status AS ENUM ('have', 'duplicate', 'need', 'unmarked');

-- 3. PROFILES
-- ============================================================
CREATE TABLE profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username      TEXT NOT NULL UNIQUE CHECK (LENGTH(username) BETWEEN 3 AND 30),
  display_name  TEXT NOT NULL CHECK (LENGTH(display_name) BETWEEN 1 AND 60),
  avatar_url    TEXT,
  city          TEXT,
  neighborhood  TEXT,
  bio           TEXT CHECK (LENGTH(bio) <= 200),
  is_public     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX ON profiles (LOWER(username));
CREATE INDEX ON profiles (city);
CREATE INDEX ON profiles (neighborhood);
CREATE INDEX ON profiles (created_at);

-- Trigger: updated_at automático
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 4. STICKERS (catálogo master)
-- ============================================================
CREATE TABLE stickers (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code          TEXT NOT NULL UNIQUE,          -- "BRA001", "ARG014"
  country_code  TEXT NOT NULL,                 -- "BRA", "ARG"
  country_name  TEXT NOT NULL,                 -- "Brasil", "Argentina"
  flag_emoji    TEXT NOT NULL,                 -- "🇧🇷"
  number        INTEGER NOT NULL CHECK (number >= 1 AND number <= 20),
  player_name   TEXT,
  sticker_type  TEXT NOT NULL DEFAULT 'player'
                CHECK (sticker_type IN ('player', 'logo', 'stadium', 'special'))
);

CREATE INDEX ON stickers (country_code);
CREATE UNIQUE INDEX ON stickers (country_code, number);

-- 5. USER_STICKERS (estado por usuário)
-- ============================================================
CREATE TABLE user_stickers (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  sticker_id  BIGINT NOT NULL REFERENCES stickers(id),
  status      sticker_status NOT NULL DEFAULT 'unmarked',
  quantity    INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE (user_id, sticker_id)
);

-- Índices críticos para a match engine
CREATE INDEX ON user_stickers (user_id);
CREATE INDEX ON user_stickers (sticker_id);
CREATE INDEX ON user_stickers (user_id, status);
CREATE INDEX ON user_stickers (status) WHERE status IN ('duplicate', 'need');

CREATE TRIGGER user_stickers_updated_at
  BEFORE UPDATE ON user_stickers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 6. MATCHES (cache pré-calculado)
-- ============================================================
CREATE TABLE matches (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_a_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user_b_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  score           INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0),
  a_gives_b       INTEGER NOT NULL DEFAULT 0 CHECK (a_gives_b >= 0),
  b_gives_a       INTEGER NOT NULL DEFAULT 0 CHECK (b_gives_a >= 0),
  last_calculated TIMESTAMPTZ NOT NULL DEFAULT now(),
  status          TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'contacted', 'done')),

  CHECK (user_a_id < user_b_id),  -- previne duplicatas (A,B) e (B,A)
  UNIQUE (user_a_id, user_b_id)
);

CREATE INDEX ON matches (user_a_id, score DESC);
CREATE INDEX ON matches (user_b_id, score DESC);
CREATE INDEX ON matches (score DESC);
CREATE INDEX ON matches (status);

-- 7. CONVERSATIONS
-- ============================================================
CREATE TABLE conversations (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_a_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user_b_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  match_id    BIGINT REFERENCES matches(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_msg_at TIMESTAMPTZ,

  CHECK (user_a_id < user_b_id),
  UNIQUE (user_a_id, user_b_id)
);

CREATE INDEX ON conversations (user_a_id);
CREATE INDEX ON conversations (user_b_id);
CREATE INDEX ON conversations (last_msg_at DESC);

-- 8. MESSAGES
-- ============================================================
CREATE TABLE messages (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  conversation_id BIGINT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content         TEXT NOT NULL CHECK (LENGTH(content) BETWEEN 1 AND 1000),
  read_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX ON messages (conversation_id, created_at DESC);
CREATE INDEX ON messages (sender_id);
CREATE INDEX ON messages USING BRIN (created_at);

-- Atualiza last_msg_at na conversa ao inserir mensagem
CREATE OR REPLACE FUNCTION update_conversation_last_msg()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE conversations
  SET last_msg_at = NOW()
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER messages_update_conversation
  AFTER INSERT ON messages
  FOR EACH ROW EXECUTE FUNCTION update_conversation_last_msg();

-- ============================================================
-- 9. ROW LEVEL SECURITY
-- ============================================================

-- PROFILES
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ver_perfis_publicos" ON profiles
  FOR SELECT USING (is_public = true OR auth.uid() = id);
CREATE POLICY "inserir_proprio_perfil" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "editar_proprio_perfil" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- STICKERS (público, read-only)
ALTER TABLE stickers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ver_catalogo" ON stickers
  FOR SELECT USING (true);

-- USER_STICKERS
ALTER TABLE user_stickers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "gerenciar_proprias_figurinhas" ON user_stickers
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "ver_duplicatas_alheias" ON user_stickers
  FOR SELECT USING (status = 'duplicate');

-- MATCHES
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ver_proprios_matches" ON matches
  FOR SELECT USING (auth.uid() = user_a_id OR auth.uid() = user_b_id);
CREATE POLICY "system_insert_matches" ON matches
  FOR INSERT WITH CHECK (true);  -- inserção via service role apenas
CREATE POLICY "system_update_matches" ON matches
  FOR UPDATE USING (true);

-- CONVERSATIONS
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ver_proprias_conversas" ON conversations
  FOR SELECT USING (auth.uid() = user_a_id OR auth.uid() = user_b_id);
CREATE POLICY "criar_conversa" ON conversations
  FOR INSERT WITH CHECK (
    auth.uid() = user_a_id OR auth.uid() = user_b_id
  );

-- MESSAGES
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ver_mensagens_proprias" ON messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM conversations c
      WHERE c.id = conversation_id
        AND (c.user_a_id = auth.uid() OR c.user_b_id = auth.uid())
    )
  );
CREATE POLICY "enviar_mensagem" ON messages
  FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- ============================================================
-- 10. REALTIME
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE matches;
ALTER PUBLICATION supabase_realtime ADD TABLE conversations;

-- ============================================================
-- 11. FUNÇÃO: MATCH ENGINE
-- Calcula matches entre um usuário e todos os outros
-- ============================================================
CREATE OR REPLACE FUNCTION calculate_matches_for_user(target_user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Upsert matches calculados
  INSERT INTO matches (user_a_id, user_b_id, score, a_gives_b, b_gives_a, last_calculated)
  SELECT
    LEAST(target_user_id, us_b.user_id) as user_a_id,
    GREATEST(target_user_id, us_b.user_id) as user_b_id,
    COUNT(DISTINCT CASE
      WHEN us_a.status = 'need' AND us_b.status = 'duplicate' THEN us_a.sticker_id
      WHEN us_b.status = 'need' AND us_a.status = 'duplicate' THEN us_b.sticker_id
    END) as score,
    COUNT(DISTINCT CASE
      WHEN us_b.status = 'need' AND us_a.status = 'duplicate' THEN us_a.sticker_id
    END) as a_gives_b,
    COUNT(DISTINCT CASE
      WHEN us_a.status = 'need' AND us_b.status = 'duplicate' THEN us_a.sticker_id
    END) as b_gives_a,
    now() as last_calculated
  FROM user_stickers us_a
  JOIN user_stickers us_b ON us_a.sticker_id = us_b.sticker_id
  WHERE us_a.user_id = target_user_id
    AND us_b.user_id != target_user_id
    AND (
      (us_a.status = 'need' AND us_b.status = 'duplicate')
      OR
      (us_a.status = 'duplicate' AND us_b.status = 'need')
    )
  GROUP BY us_b.user_id
  HAVING COUNT(*) > 0
  ON CONFLICT (user_a_id, user_b_id)
  DO UPDATE SET
    score = EXCLUDED.score,
    a_gives_b = EXCLUDED.a_gives_b,
    b_gives_a = EXCLUDED.b_gives_a,
    last_calculated = now();
END;
$$;

-- ============================================================
-- 12. TRIGGER: auto criar perfil após signup
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, username, display_name)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'username',
      LOWER(REGEXP_REPLACE(SPLIT_PART(NEW.email, '@', 1), '[^a-z0-9]', '', 'g'))
    ),
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      SPLIT_PART(NEW.email, '@', 1)
    )
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
