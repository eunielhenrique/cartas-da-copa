-- ============================================================
-- StickTrack — Database Seed Script
-- Run this in your Supabase Dashboard SQL Editor
-- ============================================================

-- Enable pgcrypto for password hashing if needed
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Adjust number constraint to support special FWC stickers up to 32
ALTER TABLE stickers DROP CONSTRAINT IF EXISTS stickers_number_check;
ALTER TABLE stickers ADD CONSTRAINT stickers_number_check CHECK (number >= 1 AND number <= 32);

-- 2. Seed stickers (FWC + Countries)
DO $$
DECLARE
  countries text[] := ARRAY['BRA', 'ARG', 'FRA', 'GER', 'ESP', 'POR', 'MEX', 'KOR', 'CAN', 'ITA', 'USA'];
  country_names text[] := ARRAY['Brasil', 'Argentina', 'França', 'Alemanha', 'Espanha', 'Portugal', 'México', 'Coreia do Sul', 'Canadá', 'Itália', 'Estados Unidos'];
  emojis text[] := ARRAY['🇧🇷', '🇦🇷', '🇫🇷', '🇩🇪', '🇪🇸', '🇵🇹', '🇲🇽', '🇰🇷', '🇨🇦', '🇮🇹', '🇺🇸'];
  c text;
  c_name text;
  c_emoji text;
  i int;
  j int;
  s_type text;
  p_name text;
  bra_players text[] := ARRAY[
    'Alisson', 'Bento', 'Ederson',
    'Marquinhos', 'Gabriel Magalhães', 'Éder Militão', 'Bremer',
    'Danilo', 'Yan Couto', 'Guilherme Arana', 'Wendell',
    'Casemiro', 'Bruno Guimarães', 'Douglas Luiz', 'João Gomes', 'Lucas Paquetá', 'Andreas Pereira',
    'Vinicius Júnior', 'Rodrygo', 'Gabriel Martinelli', 'Raphinha', 'Endrick', 'Savinho', 'Pedro', 'Luiz Henrique', 'Estêvão'
  ];
  arg_players text[] := ARRAY[
    'Emiliano Martínez', 'Gerónimo Rulli', 'Walter Benítez',
    'Cristian Romero', 'Nicolás Otamendi', 'Lisandro Martínez', 'Germán Pezzella',
    'Nahuel Molina', 'Gonzalo Montiel', 'Nicolás Tagliafico', 'Marcos Acuña',
    'Rodrigo De Paul', 'Enzo Fernández', 'Alexis Mac Allister', 'Leandro Paredes', 'Giovani Lo Celso', 'Exequiel Palacios', 'Guido Rodríguez',
    'Lionel Messi', 'Angel Di María', 'Lautaro Martínez', 'Julián Álvarez', 'Alejandro Garnacho', 'Nicolás González', 'Valentín Carboni', 'Giuliano Simeone'
  ];
BEGIN
  -- Insert FWC stickers (FIFA World Cup special)
  FOR i IN 1..30 LOOP
    INSERT INTO stickers (code, country_code, country_name, flag_emoji, number, player_name, sticker_type)
    VALUES (
      'FWC ' || i,
      'FWC',
      'FIFA',
      '🌍',
      i,
      'Especial FWC ' || i,
      CASE WHEN i IN (1, 2) THEN 'logo' ELSE 'special' END
    )
    ON CONFLICT (code) DO NOTHING;
  END LOOP;

  -- Insert Country stickers (1-32 per selection)
  FOR i IN 1..cardinality(countries) LOOP
    c := countries[i];
    c_name := country_names[i];
    c_emoji := emojis[i];
    
    FOR j IN 1..32 LOOP
      IF j = 1 THEN
        s_type := 'logo';
        p_name := 'Escudo ' || c_name;
      ELSIF j = 2 THEN
        s_type := 'special';
        p_name := 'Foto do Time ' || c_name;
      ELSIF j >= 29 AND j <= 30 THEN
        s_type := 'special';
        p_name := 'Extra Ação ' || c_name || CASE WHEN j = 29 THEN ' A' ELSE ' B' END;
      ELSIF j >= 31 AND j <= 32 THEN
        s_type := 'special';
        p_name := 'Extra Lenda ' || c_name || CASE WHEN j = 31 THEN ' A' ELSE ' B' END;
      ELSE
        s_type := 'player';
        IF c = 'BRA' THEN
          p_name := bra_players[j - 2];
        ELSIF c = 'ARG' THEN
          p_name := arg_players[j - 2];
        ELSE
          p_name := 'Jogador ' || c || ' ' || (j - 2);
        END IF;
      END IF;

      INSERT INTO stickers (code, country_code, country_name, flag_emoji, number, player_name, sticker_type)
      VALUES (
        c || ' ' || j,
        c,
        c_name,
        c_emoji,
        j,
        p_name,
        s_type
      )
      ON CONFLICT (code) DO UPDATE 
      SET player_name = EXCLUDED.player_name, sticker_type = EXCLUDED.sticker_type;
    END LOOP;
  END LOOP;
END $$;

-- 3. Seed Mock Users in auth.users
INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, aud, role, created_at, updated_at)
VALUES
  ('a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', '00000000-0000-0000-0000-000000000000', 'luciana.silva@example.com', crypt('senha123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Luciana Silva","username":"luciana_silva"}', 'authenticated', 'authenticated', now(), now()),
  ('b2c3d4e5-f67a-8b9c-0d1e-2f3a4b5c6d7e', '00000000-0000-0000-0000-000000000000', 'marcos.pires@example.com', crypt('senha123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Marcos Pires","username":"marcos_pires"}', 'authenticated', 'authenticated', now(), now()),
  ('c3d4e5f6-7a8b-9c0d-1e2f-3a4b5c6d7e8f', '00000000-0000-0000-0000-000000000000', 'ana.beatriz@example.com', crypt('senha123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Ana Beatriz","username":"ana_beatriz"}', 'authenticated', 'authenticated', now(), now()),
  ('d4e5f67a-8b9c-0d1e-2f3a-4b5c6d7e8f9a', '00000000-0000-0000-0000-000000000000', 'thiago.santos@example.com', crypt('senha123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Thiago Santos","username":"thiago_santos"}', 'authenticated', 'authenticated', now(), now()),
  ('e5f67a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b', '00000000-0000-0000-0000-000000000000', 'camila.rocha@example.com', crypt('senha123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Camila Rocha","username":"camila_rocha"}', 'authenticated', 'authenticated', now(), now())
ON CONFLICT (id) DO NOTHING;

-- 4. Update profiles with avatars, location and details
-- Luciana (Copacabana)
UPDATE profiles
SET
  avatar_url = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&auto=format&fit=crop&q=80',
  city = 'Rio de Janeiro',
  neighborhood = 'Copacabana',
  lat = -22.9698,
  lng = -43.1840,
  bio = 'Colecionando desde 1994! Tenho muitas repetidas.',
  is_public = true
WHERE id = 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d';

-- Marcos (Ipanema)
UPDATE profiles
SET
  avatar_url = 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&auto=format&fit=crop&q=80',
  city = 'Rio de Janeiro',
  neighborhood = 'Ipanema',
  lat = -22.9836,
  lng = -43.2045,
  bio = 'Troco na praça General Osório aos sábados.',
  is_public = true
WHERE id = 'b2c3d4e5-f67a-8b9c-0d1e-2f3a4b5c6d7e';

-- Ana (Botafogo)
UPDATE profiles
SET
  avatar_url = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80',
  city = 'Rio de Janeiro',
  neighborhood = 'Botafogo',
  lat = -22.9519,
  lng = -43.1808,
  bio = 'Só faltam as lendárias do Brasil e Argentina!',
  is_public = true
WHERE id = 'c3d4e5f6-7a8b-9c0d-1e2f-3a4b5c6d7e8f';

-- Thiago (Barra da Tijuca)
UPDATE profiles
SET
  avatar_url = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80',
  city = 'Rio de Janeiro',
  neighborhood = 'Barra da Tijuca',
  lat = -23.0003,
  lng = -43.3658,
  bio = 'Tenho repetidas de quase todas as seleções.',
  is_public = true
WHERE id = 'd4e5f67a-8b9c-0d1e-2f3a-4b5c6d7e8f9a';

-- Camila (Tijuca)
UPDATE profiles
SET
  avatar_url = 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop&q=80',
  city = 'Rio de Janeiro',
  neighborhood = 'Tijuca',
  lat = -22.9229,
  lng = -43.2356,
  bio = 'Bora trocar figurinhas e bater papo!',
  is_public = true
WHERE id = 'e5f67a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b';

-- 5. Seed mock user sticker inventory
-- Clear previous mock inventory if any, to avoid conflicts
DELETE FROM user_stickers WHERE user_id IN (
  'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
  'b2c3d4e5-f67a-8b9c-0d1e-2f3a4b5c6d7e',
  'c3d4e5f6-7a8b-9c0d-1e2f-3a4b5c6d7e8f',
  'd4e5f67a-8b9c-0d1e-2f3a-4b5c6d7e8f9a',
  'e5f67a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b'
);

-- Luciana
INSERT INTO user_stickers (user_id, sticker_id, status, quantity)
SELECT 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', id, 'duplicate', 1 FROM stickers WHERE code IN ('FWC 3', 'FWC 15', 'FWC 22', 'FWC 28', 'BRA 4');
INSERT INTO user_stickers (user_id, sticker_id, status, quantity)
SELECT 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', id, 'need', 1 FROM stickers WHERE code IN ('FWC 7', 'FWC 12', 'ARG 10');

-- Marcos
INSERT INTO user_stickers (user_id, sticker_id, status, quantity)
SELECT 'b2c3d4e5-f67a-8b9c-0d1e-2f3a4b5c6d7e', id, 'duplicate', 1 FROM stickers WHERE code IN ('ARG 10', 'ARG 19', 'GER 8', 'FWC 5');
INSERT INTO user_stickers (user_id, sticker_id, status, quantity)
SELECT 'b2c3d4e5-f67a-8b9c-0d1e-2f3a4b5c6d7e', id, 'need', 1 FROM stickers WHERE code IN ('BRA 4', 'BRA 10', 'FWC 22');

-- Ana
INSERT INTO user_stickers (user_id, sticker_id, status, quantity)
SELECT 'c3d4e5f6-7a8b-9c0d-1e2f-3a4b5c6d7e8f', id, 'duplicate', 1 FROM stickers WHERE code IN ('FWC 12', 'FWC 14', 'FRA 7', 'FRA 10');
INSERT INTO user_stickers (user_id, sticker_id, status, quantity)
SELECT 'c3d4e5f6-7a8b-9c0d-1e2f-3a4b5c6d7e8f', id, 'need', 1 FROM stickers WHERE code IN ('FWC 3', 'GER 8', 'FWC 15');

-- Thiago
INSERT INTO user_stickers (user_id, sticker_id, status, quantity)
SELECT 'd4e5f67a-8b9c-0d1e-2f3a-4b5c6d7e8f9a', id, 'duplicate', 1 FROM stickers WHERE code IN ('BRA 10', 'BRA 11', 'ITA 9', 'ITA 10');
INSERT INTO user_stickers (user_id, sticker_id, status, quantity)
SELECT 'd4e5f67a-8b9c-0d1e-2f3a-4b5c6d7e8f9a', id, 'need', 1 FROM stickers WHERE code IN ('ARG 19', 'FWC 28');

-- Camila
INSERT INTO user_stickers (user_id, sticker_id, status, quantity)
SELECT 'e5f67a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b', id, 'duplicate', 1 FROM stickers WHERE code IN ('FWC 7', 'FWC 8', 'ESP 6', 'ESP 9');
INSERT INTO user_stickers (user_id, sticker_id, status, quantity)
SELECT 'e5f67a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b', id, 'need', 1 FROM stickers WHERE code IN ('BRA 11', 'ITA 9');
