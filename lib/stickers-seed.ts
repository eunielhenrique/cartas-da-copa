// Dados seed das figurinhas da Copa do Mundo 2026
// 48 seleções × 20 figurinhas = 960 figurinhas

export const COUNTRIES = [
  // GRUPO A
  { code: 'USA', name: 'Estados Unidos', flag: '🇺🇸' },
  { code: 'CAN', name: 'Canadá', flag: '🇨🇦' },
  { code: 'MEX', name: 'México', flag: '🇲🇽' },
  { code: 'PAN', name: 'Panamá', flag: '🇵🇦' },

  // GRUPO B
  { code: 'ARG', name: 'Argentina', flag: '🇦🇷' },
  { code: 'CHI', name: 'Chile', flag: '🇨🇱' },
  { code: 'PER', name: 'Peru', flag: '🇵🇪' },
  { code: 'ECU', name: 'Equador', flag: '🇪🇨' },

  // GRUPO C
  { code: 'BRA', name: 'Brasil', flag: '🇧🇷' },
  { code: 'URU', name: 'Uruguai', flag: '🇺🇾' },
  { code: 'COL', name: 'Colômbia', flag: '🇨🇴' },
  { code: 'VEN', name: 'Venezuela', flag: '🇻🇪' },

  // GRUPO D
  { code: 'FRA', name: 'França', flag: '🇫🇷' },
  { code: 'ESP', name: 'Espanha', flag: '🇪🇸' },
  { code: 'GER', name: 'Alemanha', flag: '🇩🇪' },
  { code: 'POR', name: 'Portugal', flag: '🇵🇹' },

  // GRUPO E
  { code: 'ENG', name: 'Inglaterra', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  { code: 'NED', name: 'Holanda', flag: '🇳🇱' },
  { code: 'BEL', name: 'Bélgica', flag: '🇧🇪' },
  { code: 'SCO', name: 'Escócia', flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿' },

  // GRUPO F
  { code: 'ITA', name: 'Itália', flag: '🇮🇹' },
  { code: 'CRO', name: 'Croácia', flag: '🇭🇷' },
  { code: 'AUT', name: 'Áustria', flag: '🇦🇹' },
  { code: 'SUI', name: 'Suíça', flag: '🇨🇭' },

  // GRUPO G
  { code: 'JPN', name: 'Japão', flag: '🇯🇵' },
  { code: 'KOR', name: 'Coreia do Sul', flag: '🇰🇷' },
  { code: 'AUS', name: 'Austrália', flag: '🇦🇺' },
  { code: 'NZL', name: 'Nova Zelândia', flag: '🇳🇿' },

  // GRUPO H
  { code: 'MAR', name: 'Marrocos', flag: '🇲🇦' },
  { code: 'SEN', name: 'Senegal', flag: '🇸🇳' },
  { code: 'EGY', name: 'Egito', flag: '🇪🇬' },
  { code: 'NGA', name: 'Nigéria', flag: '🇳🇬' },

  // GRUPO I
  { code: 'CUW', name: 'Curaçao', flag: '🇨🇼' },
  { code: 'TRI', name: 'Trinidad e Tobago', flag: '🇹🇹' },
  { code: 'JAM', name: 'Jamaica', flag: '🇯🇲' },
  { code: 'HON', name: 'Honduras', flag: '🇭🇳' },

  // GRUPO J
  { code: 'ALG', name: 'Argélia', flag: '🇩🇿' },
  { code: 'CMR', name: 'Camarões', flag: '🇨🇲' },
  { code: 'CIV', name: 'Costa do Marfim', flag: '🇨🇮' },
  { code: 'GHA', name: 'Gana', flag: '🇬🇭' },

  // GRUPO K
  { code: 'IRN', name: 'Irã', flag: '🇮🇷' },
  { code: 'SAU', name: 'Arábia Saudita', flag: '🇸🇦' },
  { code: 'QAT', name: 'Catar', flag: '🇶🇦' },
  { code: 'IRQ', name: 'Iraque', flag: '🇮🇶' },

  // GRUPO L
  { code: 'MEX2', name: 'México B', flag: '🇲🇽' }, // placeholder
  { code: 'SLV', name: 'El Salvador', flag: '🇸🇻' },
  { code: 'COS', name: 'Costa Rica', flag: '🇨🇷' },
  { code: 'BOL', name: 'Bolívia', flag: '🇧🇴' },
] as const

export type CountryCode = typeof COUNTRIES[number]['code']

export const STICKERS_PER_COUNTRY = 20

// Gera o catálogo completo de figurinhas
export function generateStickersCatalog() {
  const stickers = []

  for (const country of COUNTRIES) {
    for (let i = 1; i <= STICKERS_PER_COUNTRY; i++) {
      stickers.push({
        code: `${country.code}${String(i).padStart(3, '0')}`,
        country_code: country.code,
        country_name: country.name,
        flag_emoji: country.flag,
        number: i,
        sticker_type: i === 1 ? 'logo' : i === 20 ? 'stadium' : 'player',
      })
    }
  }

  return stickers
}

export const TOTAL_STICKERS = COUNTRIES.length * STICKERS_PER_COUNTRY
