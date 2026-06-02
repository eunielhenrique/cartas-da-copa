'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { DiscoverUser } from '@/types/database'
import { stickersByCodeMap } from '@/lib/supabase/staticStickers'
import {
  HeartIcon,
  XIcon,
  StarIcon,
  UndoIcon,
  ZapIcon,
  MapPinIcon,
  GpsIcon,
  CardsIcon,
  ArrowUpRightIcon,
  ArrowDownLeftIcon,
  GlobeIcon,
  SettingsIcon,
  MessageIcon
} from '@/components/ui/Icons'

interface DiscoverClientProps {
  initialLat: number | null
  initialLng: number | null
  initialRadius: number
}

const RADIUS_OPTIONS = [5, 10, 25, 50, 100, 200]

const BG_GRADIENTS = [
  ['#1a0533', '#6d1b7b'],
  ['#0a1929', '#0d47a1'],
  ['#004d1a', '#1b5e20'],
  ['#4a0000', '#b71c1c'],
  ['#1a1200', '#f57f17'],
  ['#003333', '#006064'],
]

export interface DiscoverCard extends DiscoverUser {
  card_id: string
  featured_sticker: string
}

const hashString = (str: string) => {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  return Math.abs(hash)
}

const COUNTRY_MAP: Record<string, { name: string; iso: string; flag: string; clubs: string[] }> = {
  'BRA': { name: 'Brasil', iso: 'br', flag: 'BRA', clubs: ['REAL MADRID (ESP)', 'ARSENAL (ENG)', 'FC BARCELONA (ESP)', 'PARIS SG (FRA)', 'FLAMENGO (BRA)'] },
  'ARG': { name: 'Argentina', iso: 'ar', flag: 'ARG', clubs: ['INTER MIAMI (USA)', 'ATLÉTICO MADRID (ESP)', 'SL BENFICA (POR)', 'CHELSEA FC (ENG)', 'BOCA JUNIORS (ARG)'] },
  'FRA': { name: 'França', iso: 'fr', flag: 'FRA', clubs: ['REAL MADRID (ESP)', 'PARIS SG (FRA)', 'BAYERN MUNICH (GER)', 'INTER MILAN (ITA)', 'AC MILAN (ITA)'] },
  'GER': { name: 'Alemanha', iso: 'de', flag: 'GER', clubs: ['BAYERN MUNICH (GER)', 'FC BARCELONA (ESP)', 'REAL MADRID (ESP)', 'BORUSSIA DORTMUND (GER)'] },
  'ESP': { name: 'Espanha', iso: 'es', flag: 'ESP', clubs: ['FC BARCELONA (ESP)', 'REAL MADRID (ESP)', 'ATHLETIC BILBAO (ESP)', 'MANCHESTER CITY (ENG)'] },
  'POR': { name: 'Portugal', iso: 'pt', flag: 'POR', clubs: ['AL-NASSR FC (KSA)', 'SL BENFICA (POR)', 'FC PORTO (POR)', 'PARIS SG (FRA)', 'AC MILAN (ITA)'] },
  'MEX': { name: 'México', iso: 'mx', flag: 'MEX', clubs: ['CLUB AMÉRICA (MEX)', 'TIGRES UANL (MEX)', 'FEYENOORD (NED)', 'DYNAMO MOSCOW (RUS)'] },
  'RSA': { name: 'África do Sul', iso: 'za', flag: 'RSA', clubs: ['MAMELODI SUNDOWNS (RSA)', 'ORLANDO PIRATES (RSA)', 'KAIZER CHIEFS (RSA)', 'FCSB (ROU)'] },
  'KOR': { name: 'Coreia do Sul', iso: 'kr', flag: 'KOR', clubs: ['TOTTENHAM HOTSPUR (ENG)', 'PARIS SG (FRA)', 'MAINZ 05 (GER)', 'ULSAN HYUNDAI (KOR)'] },
  'CZE': { name: 'Chéquia', iso: 'cz', flag: 'CZE', clubs: ['SLAVIA PRAGUE (CZE)', 'SPARTA PRAGUE (CZE)', 'BAYER LEVERKUSEN (GER)', 'WEST HAM (ENG)'] },
  'CAN': { name: 'Canadá', iso: 'ca', flag: 'CAN', clubs: ['LILLE OSC (FRA)', 'BAYERN MUNICH (GER)', 'PORTLAND TIMBERS (USA)', 'CELTIC FC (SCO)'] },
  'BIH': { name: 'Bósnia e Herc.', iso: 'ba', flag: 'BIH', clubs: ['FENERBAHÇE (TUR)', 'ST PAULI (GER)', 'KASIMPASA (TUR)', 'SLAVIA PRAGUE (CZE)'] },
  'QAT': { name: 'Catar', iso: 'qa', flag: 'QAT', clubs: ['AL-SADD SC (QAT)', 'AL-DUHAIL SC (QAT)', 'AL-GHARAFA SC (QAT)'] },
  'ITA': { name: 'Itália', iso: 'it', flag: 'ITA', clubs: ['INTER MILAN (ITA)', 'JUVENTUS (ITA)', 'AS ROMA (ITA)', 'ARSENAL (ENG)', 'ATALANTA (ITA)'] },
  'USA': { name: 'Estados Unidos', iso: 'us', flag: 'USA', clubs: ['AC MILAN (ITA)', 'PSV EINDHOVEN (NED)', 'MONACO (FRA)', 'COVENTRY CITY (ENG)'] }
}

const PROCEDURAL_NAMES: Record<string, string[]> = {
  'BRA': ['Lucas', 'Matheus', 'Felipe', 'Thiago', 'Gabriel', 'Marcos', 'Bruno', 'Rodrigo', 'Douglas', 'Alexandre'],
  'ARG': ['Lautaro', 'Nicolás', 'Rodrigo', 'Julián', 'Enzo', 'Alexis', 'Leandro', 'Cristian', 'Gonzalo', 'Nahuel'],
  'FRA': ['Antoine', 'Aurélien', 'Theo', 'Jules', 'Dayot', 'Eduardo', 'Adrien', 'Ousmane', 'Marcus', 'Kingsley'],
  'GER': ['Leon', 'Leroy', 'Joshua', 'Serge', 'Kai', 'Florian', 'Jamal', 'Ilkay', 'Thomas', 'Antonio'],
  'ESP': ['Pedri', 'Gavi', 'Alvaro', 'Ferran', 'Dani', 'Nico', 'Robin', 'Aymeric', 'Alejandro', 'Martin'],
  'POR': ['João', 'Diogo', 'Bernardo', 'Bruno', 'Ruben', 'Rafael', 'Gonçalo', 'Pedro', 'Nuno', 'Vitinha'],
  'MEX': ['Santiago', 'Hirving', 'Raúl', 'Alexis', 'Roberto', 'Cesar', 'Edson', 'Orbelín', 'Marcel', 'Luis'],
  'RSA': ['Ronwen', 'Sipho', 'Aubrey', 'Samukele', 'Mbekezeli', 'Khulumani', 'Siyabonga', 'Khuliso', 'Nkosinathi', 'Teboho'],
  'KOR': ['Heung-min', 'Hee-chan', 'Gue-sung', 'Kang-in', 'In-beom', 'Jae-sung', 'Young-woo', 'Min-jae', 'Yu-min', 'Seung-gyu'],
  'CZE': ['Patrik', 'Adam', 'Tomas', 'Lukas', 'Matej', 'David', 'Michal', 'Vladimir', 'Ladislav', 'Jindrich'],
  'CAN': ['Jonathan', 'Cyle', 'Liam', 'Tajon', 'Niko', 'Mathieu', 'Jacob', 'Ismaël', 'Stephen', 'Kamal'],
  'BIH': ['Edin', 'Ermedin', 'Samed', 'Haris', 'Amar', 'Esmir', 'Dzenis', 'Ivan', 'Armin', 'Benjamin'],
  'QAT': ['Meshaal', 'Sultan', 'Lucas', 'Homam', 'Boualem', 'Pedro', 'Tarek', 'Mohamed', 'Karim', 'Assim'],
  'ITA': ['Gianluigi', 'Giovanni', 'Alessandro', 'Federico', 'Nicolo', 'Davide', 'Giacomo', 'Mateo', 'Lorenzo', 'Andrea'],
  'USA': ['Christian', 'Weston', 'Tyler', 'Timothy', 'Antonee', 'Yunus', 'Folarin', 'Brenden', 'Walker', 'Chris']
}

const PROCEDURAL_SURNAMES: Record<string, string[]> = {
  'BRA': ['Silva', 'Santos', 'Oliveira', 'Souza', 'Pereira', 'Costa', 'Rodrigues', 'Almeida', 'Nascimento', 'Melo'],
  'ARG': ['Martínez', 'Fernández', 'González', 'Rodríguez', 'López', 'Gómez', 'Díaz', 'Álvarez', 'Romero', 'Pérez'],
  'FRA': ['Hernández', 'Pavard', 'Konaté', 'Upamecano', 'Dembélé', 'Tchouaméni', 'Camavinga', 'Rabiot', 'Griezmann', 'Kolo Muani'],
  'GER': ['Goretzka', 'Sané', 'Kimmich', 'Gnabry', 'Havertz', 'Wirtz', 'Musiala', 'Gündogan', 'Müller', 'Rüdiger'],
  'ESP': ['González', 'Páez', 'Morata', 'Torres', 'Olmo', 'Williams', 'Le Normand', 'Laporte', 'Balde', 'Zubimendi'],
  'POR': ['Cancelo', 'Dalot', 'Mendes', 'Inácio', 'Silva', 'Fernandes', 'Neves', 'Ramos', 'Neto', 'Leão'],
  'MEX': ['Giménez', 'Lozano', 'Jiménez', 'Vega', 'Alvarado', 'Huerta', 'Alvarez', 'Pineda', 'Sánchez', 'Malagón'],
  'RSA': ['Williams', 'Chaine', 'Modiba', 'Kabini', 'Mbokazi', 'Ndamane', 'Ngezana', 'Mudau', 'Sibisi', 'Mokoena'],
  'KOR': ['Son', 'Hwang', 'Cho', 'Lee', 'Hwang', 'Lee', 'Seol', 'Kim', 'Cho', 'Kim'],
  'CZE': ['Schick', 'Hlozek', 'Chory', 'Cerny', 'Sulc', 'Vydra', 'Soucek', 'Cerv', 'Provod', 'Coufal'],
  'CAN': ['David', 'Larin', 'Millar', 'Buchanan', 'Sigur', 'Choinière', 'Shaffelburg', 'Osorio', 'Eustáquio', 'Davies'],
  'BIH': ['Dzeko', 'Demirovic', 'Bazdar', 'Tabakovic', 'Memic', 'Bajraktarevic', 'Burnic', 'Sunjic', 'Gigovic', 'Kolasinac'],
  'QAT': ['Barsham', 'Albrake', 'Mendes', 'Ahmed', 'Khoukhi', 'Miguel', 'Salman', 'Al-Mannai', 'Boudiaf', 'Madibo'],
  'ITA': ['Donnarumma', 'Di Lorenzo', 'Bastoni', 'Barella', 'Frattesi', 'Retegui', 'Raspadori', 'Dimarco', 'Mancini', 'Chiesa'],
  'USA': ['Pulisic', 'McKennie', 'Adams', 'Weah', 'Robinson', 'Musah', 'Balogun', 'Aaronson', 'Zimmerman', 'Richards']
}

const defaultNames = ['John', 'David', 'James', 'Michael', 'Robert', 'William', 'Thomas', 'Daniel', 'Paul', 'Mark']
const defaultSurnames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Garcia', 'Rodriguez', 'Wilson']

const PLAYER_PHOTOS_BY_POSITION: Record<string, string[]> = {
  'Atacante': [
    'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1624880351068-76a04eefd27a?w=600&auto=format&fit=crop&q=80'
  ],
  'Meio-Campo': [
    'https://images.unsplash.com/photo-1544698310-74ea9d1c8258?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1551958219-acbc608c6377?w=600&auto=format&fit=crop&q=80'
  ],
  'Defensor': [
    'https://images.unsplash.com/photo-1510279788855-3c97f027f51d?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600&auto=format&fit=crop&q=80'
  ],
  'Goleiro': [
    'https://images.unsplash.com/photo-1518063319789-7217e6706b04?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1560169897-fc0cdbdfa4d5?w=600&auto=format&fit=crop&q=80'
  ]
}

export function getStickerDetails(code: string) {
  const defaultPhoto = 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=600&auto=format&fit=crop&q=80'
  
  if (!code) return { 
    name: 'Figurinha', 
    team: 'Especial', 
    rarity: 'standard' as const, 
    color: '#4db2b6', 
    flag: 'GLO', 
    position: 'Especial', 
    photo: defaultPhoto,
    birthDate: '01-01-2000',
    height: '1,80 m',
    weight: '75 kg',
    club: 'FIFA COPA 2026',
    isoCode: 'un'
  }
  
  const cleanedCode = code.trim().toUpperCase()
  const match = cleanedCode.match(/^([A-Z]+)\s*(\d+)$/)
  const prefix = match ? match[1] : cleanedCode
  const numStr = match ? match[2] : ''
  const num = numStr ? parseInt(numStr, 10) : 0

  const defaultBaseColor = '#4db2b6'

  const country = COUNTRY_MAP[prefix] || { 
    name: 'Seleção', 
    iso: 'un', 
    flag: prefix || 'GLO', 
    clubs: ['FIFA Club'] 
  }

  // Hardcoded Top Famous Players
  const DB: Record<string, { 
    name: string; 
    team: string; 
    rarity: 'legendary' | 'shiny' | 'standard'; 
    color: string; 
    flag: string; 
    position: string; 
    photo: string;
    birthDate: string;
    height: string;
    weight: string;
    club: string;
    isoCode: string;
  }> = {
    'ARG10': { 
      name: 'Lionel Messi', 
      team: 'Argentina', 
      rarity: 'legendary', 
      color: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', 
      flag: 'ARG', 
      position: 'Atacante', 
      photo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=600&auto=format&fit=crop&q=80',
      birthDate: '24-6-1987',
      height: '1,70 m',
      weight: '72 kg',
      club: 'INTER MIAMI (USA)',
      isoCode: 'ar'
    },
    'BRA14': { 
      name: 'Vinicius Júnior', 
      team: 'Brasil', 
      rarity: 'legendary', 
      color: 'linear-gradient(135deg, #0f1c2b 0%, #00c853 100%)', 
      flag: 'BRA', 
      position: 'Atacante', 
      photo: 'https://images.unsplash.com/photo-1624880351068-76a04eefd27a?w=600&auto=format&fit=crop&q=80',
      birthDate: '12-7-2000',
      height: '1,76 m',
      weight: '73 kg',
      club: 'REAL MADRID (ESP)',
      isoCode: 'br'
    },
    'POR15': { 
      name: 'Cristiano Ronaldo', 
      team: 'Portugal', 
      rarity: 'legendary', 
      color: 'linear-gradient(135deg, #0d121f 0%, #ff2222 100%)', 
      flag: 'POR', 
      position: 'Atacante', 
      photo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=600&auto=format&fit=crop&q=80',
      birthDate: '5-2-1985',
      height: '1,87 m',
      weight: '83 kg',
      club: 'AL-NASSR FC (KSA)',
      isoCode: 'pt'
    },
    'FRA10': { 
      name: 'Kylian Mbappé', 
      team: 'França', 
      rarity: 'legendary', 
      color: 'linear-gradient(135deg, #0d121f 0%, #0d47a1 100%)', 
      flag: 'FRA', 
      position: 'Atacante', 
      photo: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=600&auto=format&fit=crop&q=80',
      birthDate: '20-12-1998',
      height: '1,78 m',
      weight: '75 kg',
      club: 'REAL MADRID (ESP)',
      isoCode: 'fr'
    },
    'KOR18': { 
      name: 'Heung-min Son', 
      team: 'Coreia do Sul', 
      rarity: 'legendary', 
      color: 'linear-gradient(135deg, #240a0a 0%, #ff3d00 100%)', 
      flag: 'KOR', 
      position: 'Atacante', 
      photo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=600&auto=format&fit=crop&q=80',
      birthDate: '8-7-1992',
      height: '1,84 m',
      weight: '77 kg',
      club: 'TOTTENHAM (ENG)',
      isoCode: 'kr'
    },
    'CAN3': { 
      name: 'Alphonso Davies', 
      team: 'Canadá', 
      rarity: 'legendary', 
      color: 'linear-gradient(135deg, #240a0a 0%, #e53935 100%)', 
      flag: 'CAN', 
      position: 'Defensor', 
      photo: 'https://images.unsplash.com/photo-1510279788855-3c97f027f51d?w=600&auto=format&fit=crop&q=80',
      birthDate: '2-11-2000',
      height: '1,83 m',
      weight: '75 kg',
      club: 'BAYERN MUNICH (GER)',
      isoCode: 'ca'
    }
  }

  const key = `${prefix}${num}`
  if (DB[key]) {
    return {
      ...DB[key],
      photo: `/api/sticker-image?code=${key}`
    }
  }

  let position = 'Jogador'
  let rarity: 'standard' | 'shiny' | 'legendary' = 'standard'
  let photo = `/api/sticker-image?code=${cleanedCode}`

  const seed = hashString(cleanedCode)

  // Consultar o mapeamento estático
  const formattedCode = `${prefix} ${num}`
  const staticInfo = stickersByCodeMap.get(formattedCode)

  if (staticInfo) {
    if (staticInfo.sticker_type === 'logo') {
      position = 'Escudo'
      rarity = 'shiny'
    } else if (staticInfo.sticker_type === 'special') {
      if (num === 13) {
        position = 'Seleção'
      } else {
        position = 'Especial'
      }
      if (num >= 29 && num <= 32) {
        rarity = 'shiny'
      }
    } else {
      // Posição baseada na escalação típica de 26 jogadores + goleiros
      if (num >= 2 && num <= 4) {
        position = 'Goleiro'
      } else if (num >= 5 && num <= 12) {
        position = 'Defensor'
      } else if (num >= 14 && num <= 19) {
        position = 'Meio-Campo'
      } else if (num >= 20 && num <= 28) {
        position = 'Atacante'
      } else {
        position = 'Jogador'
      }

      if (num === 10 || num === 7) {
        rarity = seed % 2 === 0 ? 'legendary' : 'shiny'
      } else if (seed % 9 === 0) {
        rarity = 'shiny'
      }
    }
  } else {
    // Fallback original para quando staticInfo for nulo
    if (num === 1) {
      position = 'Escudo'
      rarity = 'shiny'
    } else if (num === 13) {
      position = 'Seleção'
      rarity = 'standard'
    } else {
      const posOptions = ['Goleiro', 'Defensor', 'Meio-Campo', 'Atacante']
      position = posOptions[num % posOptions.length] ?? 'Jogador'
      
      if (num === 10 || num === 7) {
        rarity = seed % 2 === 0 ? 'legendary' : 'shiny'
      } else if (seed % 9 === 0) {
        rarity = 'shiny'
      }
    }
  }

  const birthYear = 1988 + (seed % 17)
  const birthMonth = 1 + (seed % 12)
  const birthDay = 1 + (seed % 28)
  const birthDate = `${birthDay}-${birthMonth}-${birthYear}`

  const heightVal = (1.70 + (seed % 24) / 100).toFixed(2)
  const height = `${heightVal.replace('.', ',')} m`

  const weightVal = 65 + (seed % 22)
  const weight = `${weightVal} kg`

  const clubList = country.clubs
  const club = clubList[seed % clubList.length] ?? 'CLUB DE FUTEBOL'

  let name = staticInfo ? staticInfo.player_name : `Jogador`
  if (!staticInfo) {
    if (position !== 'Escudo' && position !== 'Seleção') {
      const names = PROCEDURAL_NAMES[prefix] || defaultNames
      const surnames = PROCEDURAL_SURNAMES[prefix] || defaultSurnames
      const firstName = names[seed % names.length]
      const lastName = surnames[(seed + 3) % surnames.length]
      name = `${firstName} ${lastName}`
    } else if (position === 'Escudo') {
      name = `Brasão ${country.name}`
    } else {
      name = `Time do ${country.name}`
    }
  }

  return {
    name,
    team: country.name,
    rarity,
    color: rarity === 'legendary' 
      ? 'linear-gradient(135deg, #bf953f 0%, #fcf6ba 25%, #b38728 50%, #fbf5b7 75%, #aa771c 100%)' 
      : rarity === 'shiny' 
        ? 'linear-gradient(135deg, #a1c4fd 0%, #b0bec5 50%, #c2e9fb 100%)'
        : defaultBaseColor,
    flag: country.flag,
    position,
    photo,
    birthDate,
    height,
    weight,
    club,
    isoCode: country.iso
  }
}

function FifaLogo2026({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 412.75 636.8" 
      className={className}
      fill="currentColor"
    >
      <path d="M368.53 571.51h-1.44v9.11h1.44V577h7.37v-1.85h-7.37zm7.36-13.13h-8c-.25 0-.44.07-.58.19-.14.14-.21.33-.21.58v2.03l6.98 3.22-6.98 3.22v2.01c0 .24.07.44.21.58s.33.21.58.21h8v-1.78h-7.35l7.35-3.34v-1.77l-7.36-3.36h7.36v-1.78Z" fill="#fff"/>
      <path d="M233.02 325.67h58.97c47.31 0 85.65 38.04 85.65 84.98h-85.65c47.31 0 85.65 38.04 85.65 84.98s-38.34 84.98-85.65 84.98H120.7c-47.31 0-85.65-38.04-85.65-84.98v-84.98c0-46.94 38.34-84.98 85.65-84.98h49.25c.04.36.07.73.09 1.1.03.4.06.8.1 1.2.04.32.12.64.2.96.03.14.07.28.1.42.08.34.16.68.23 1.02.14.61.28 1.22.41 1.84.05.21.02.45-.01.66-.16.94.02 1.83.39 2.69.39.89.6 1.79.36 2.77-.22.9-.21 1.82-.05 2.74.07.43.01.89-.07 1.33-.12.68-.25 1.36-.38 2.04-.14.72-.28 1.44-.4 2.16-.27 1.61-.26 3.23.15 4.81.14.55.44 1.08.77 1.56.42.62.81 1.21.54 2.01-.05.15-.02.33 0 .5 0 .03 0 .05.01.08l.27 1.96c.04.32.09.63.13.94.17 1.2-.47 2.1-1.1 3l-.09.12-.24.33c-.22.29-.43.59-.61.9-.13.23-.19.55-.15.81.08.61-.02 1.17-.21 1.73-.21.64-.28 1.29-.14 1.98.2 1.01-.07 1.96-.7 2.76-.5.64-.77 1.35-.88 2.14-.17 1.2-.55 2.34-.94 3.48-.1.29-.19.57-.29.86-.24.74-.47 1.49-.69 2.23-.07.22-.13.44-.2.65-.18.58-.36 1.17-.51 1.76-.28 1.14-.53 2.28-.77 3.43-.15.74-.35 1.44-.77 2.1-.3.48-.52 1.01-.74 1.54-.1.25-.2.49-.31.73-.15.33-.3.65-.47.97-.2.37-.41.72-.63 1.08-.03.05-.06.1-.09.14-.1.17-.2.35-.35.46-.44.32-.61.79-.76 1.27-.74 2.37-1.46 4.75-2.18 7.13-.5 1.63-.99 3.26-1.47 4.9-.11.36-.3.61-.55.89-.56.61-1.07 1.29-1.51 1.99-1.02 1.65-1.99 3.32-2.97 4.99l-.16.27c-.16.27-.3.55-.44.83-.17.34-.34.68-.54 1.01-.14.22-.31.4-.49.59-.15.16-.3.32-.42.5-1.67 2.39-3.15 4.89-4.37 7.53v.02c-.11.22-.24.49-.19.69.12.5-.07.87-.27 1.27-.05.09-.1.19-.14.28a43 43 0 0 0-1.44 3.58c-.91 2.55-1.81 5.11-2.67 7.68-.16.5-.25 1.02-.34 1.55-.05.3-.1.6-.17.9-.04.2-.13.43-.27.57-1.21 1.13-1.53 2.62-1.7 4.17-.02.17.04.34.09.51.01.04.03.09.04.13.02.07.06.15.1.22.06.11.11.22.11.33 0 .96.62 1.22 1.42 1.3.08 0 .15.02.23.03.09.02.18.03.27.04.42.02.84.03 1.26.05 1.14.05 2.28.1 3.43.12 1.99.05 3.97.08 5.96.12l3.41.06c1.31.03 2.62.05 3.93.08s2.62.05 3.93.08c1.56.03 3.13.06 4.69.08 1.56.03 3.13.05 4.69.08h.09c.3 0 .61 0 .79.33h1.68l.31-.06c.22-.05.45-.1.67-.1q4.89-.015 9.78 0c.22 0 .45.05.67.1l.31.06h.33a2.84 2.84 0 0 1 2.01 0h51.64l.28-.06c.2-.05.4-.1.61-.1q2.715-.015 5.43 0c.2 0 .4.05.61.1.09.02.19.05.28.06h3.02c.61-.47 1.57-.47 2.18 0h2.85c.2-.35.52-.34.84-.33h1.53c.9 0 1.81.02 2.71-.02.98-.04 1.96-.14 2.94-.24.27-.03.54-.06.81-.08.22-.02.47-.06.64-.18.05-.04.1-.07.16-.11.28-.19.58-.4.66-.67.52-1.78.79-3.6-.45-5.2-.58-.75-.87-1.55-1.17-2.42l-.03-.08c-.79-2.24-1.65-4.46-2.51-6.68-.24-.62-.48-1.24-.72-1.87-.22-.57-.46-1.13-.69-1.69l-.42-1.02c-.15-.38-.39-.7-.63-1.02-.16-.22-.32-.43-.45-.65-.16-.27-.19-.6-.23-.93s-.07-.66-.22-.97a71 71 0 0 0-4.28-7.69c-.06-.1-.13-.2-.19-.29-.24-.37-.48-.73-.67-1.13-1.35-2.8-2.82-5.53-4.5-8.14-.02-.03-.03-.06-.05-.09-.06-.1-.11-.2-.2-.25-.61-.37-.79-.96-.97-1.57-.03-.09-.05-.17-.08-.26-.97-3.09-1.97-6.18-2.97-9.26-.26-.79-.55-1.58-.87-2.35-.1-.25-.28-.49-.48-.67-1.31-1.17-2.37-2.55-3.44-3.93-.33-.43-.67-.87-1.01-1.29-.04-.04-.07-.09-.1-.14-.08-.11-.17-.23-.28-.3-1.2-.78-1.84-1.99-2.46-3.18-.07-.14-.14-.27-.21-.4-.95-1.77-1.78-3.6-2.6-5.43-.16-.36-.33-.72-.49-1.08-.17-.36-.21-.83-.15-1.22.16-1.05.22-2.11.29-3.17.01-.19.02-.39.04-.58.07-1.1.01-2.15-.14-3.24-.08-.59.01-1.2.11-1.81.03-.17.05-.34.08-.51.14-1.01.18-2-.39-2.92-.15-.24-.17-.56-.18-.85v-.04q-.015-.36 0-.72c0-.29 0-.59-.02-.88-.03-.38-.09-.81-.28-1.12-.55-.87-.67-1.83-.7-2.81-.03-.95-.3-1.82-.57-2.71l-.04-.14a56 56 0 0 1-1.03-3.8c-.08-.35-.02-.75.04-1.13v-.04c.09-.55.22-1.1.36-1.64.18-.7.28-1.38-.36-1.93-.1-.08-.19-.25-.18-.37.03-.21.04-.42.04-.64.02-.54.04-1.08.39-1.54.38-.49.48-1.05.5-1.65.02-.44.06-.87.09-1.31.03-.32.06-.63.08-.95.01-.2.01-.4.01-.6 0-.24 0-.49.02-.73.04-.42.08-.85.22-1.22.24-.63.38-1.27.43-1.95.06-.78.25-1.54.44-2.3.08-.31.29-.61.51-.86.87-1 1.04-2.12.66-3.36-.01-.05-.03-.09-.04-.14a2.3 2.3 0 0 0-.12-.34c-.23-.48-.18-.93.04-1.36Zm5.13-14.56h139.5v-84.98H292c47.31 0 85.65-38.04 85.65-84.98S339.31 56.17 292 56.17H120.7c-47.31 0-85.65 38.04-85.65 84.98h85.65c-47.31 0-85.65 38.04-85.65 84.98v84.98h134.41c0-.37 0-.73-.02-1.1-.04-.84-.3-1.71-.61-2.5-.49-1.22-.43-2.4-.03-3.6.07-.2.2-.43.37-.53.51-.31.54-.76.43-1.24-.33-1.48-.72-2.93-1.67-4.17-.26-.34-.47-.71-.68-1.09-.06-.11-.13-.23-.19-.34-.09-.15-.17-.3-.26-.44-.61-1.06-1.22-2.12-2.02-3.06l-.04-.05c-.8-.94-1.61-1.88-1.76-3.2-.03-.21-.15-.41-.27-.62-.04-.07-.09-.14-.12-.21-.49-.92-1.02-1.78-1.99-2.31-.51-.29-.78-.81-.57-1.44.19-.58.07-1.11-.21-1.61-.21-.37-.42-.74-.64-1.11-.26-.45-.53-.9-.78-1.36-.15-.29-.28-.61-.31-.93-.02-.31.01-.63.05-.94l.03-.31c.1-1.01.18-2-.44-2.91-.21-.32-.35-.7-.45-1.08-.41-1.65-.82-3.29-1.22-4.94-.17-.68-.33-1.37-.5-2.05-.03-.12-.06-.24-.09-.35-.08-.34-.16-.69-.27-1.02-.09-.3-.19-.6-.3-.89-.15-.44-.31-.89-.42-1.34-.01-.05-.03-.09-.04-.14-.25-.95-.51-1.9-.31-2.91.03-.16 0-.34-.04-.52 0-.05-.02-.09-.03-.14-.07-.38-.14-.77-.22-1.15l-.15-.67c-.24-1.06-.48-2.11-.74-3.16-.14-.56-.29-1.11-.44-1.66s-.3-1.1-.44-1.66c-.07-.29-.09-.63-.02-.91.19-.79.06-1.55-.09-2.32-.05-.27-.07-.55-.08-.83 0-.17-.02-.34-.03-.5-.03-.33-.05-.66-.08-.99-.06-1-.13-2-.5-2.96-.2-.52-.2-1.07-.14-1.65.05-.41 0-.83-.05-1.26-.02-.19-.04-.38-.05-.57l-.03-.47c-.02-.31-.05-.62-.06-.93 0-.09 0-.18.02-.27.01-.13.03-.27 0-.39-.07-.28-.14-.57-.2-.85-.2-.86-.4-1.72-.72-2.54-.47-1.19-.5-2.38-.21-3.53.3-1.2.09-2.19-.55-3.18-.35-.53-.63-1.12-.88-1.71-.33-.79-.63-1.61-.91-2.42q-.87-2.625-1.71-5.25l-.18-.57c-.17-.54-.34-1.07-.51-1.61q-.405-1.305-.84-2.61c-.08-.24-.19-.46-.31-.68-.08-.15-.15-.3-.22-.45-.04-.08-.07-.16-.11-.25-.12-.25-.24-.5-.26-.76-.04-.75-.31-1.42-.61-2.08-.15-.32-.31-.63-.47-.95-.29-.58-.59-1.17-.81-1.77-.29-.81-.52-1.64-.75-2.48-.11-.41-.22-.81-.34-1.22-.06-.2-.11-.41-.16-.61-.13-.51-.26-1.01-.5-1.46-.69-1.23-.65-2.52-.51-3.84.04-.41.01-.77-.21-1.11-.36-.55-.43-1.14-.26-1.77l.06-.21c.09-.34.18-.67.24-1.01.07-.41.12-.82.12-1.23v-1.49c0-.79-.01-1.57.02-2.36.03-.69.1-1.37.17-2.05.05-.45.09-.91.13-1.36.11-1.52 1.34-2.45 2.84-2.12l.13.03c.12.03.24.06.36.06.41.02.64-.18.66-.58 0-.13-.01-.25-.04-.38l-.03-.2c-.04-.39-.09-.78-.14-1.16-.17-1.3-.33-2.6-.26-3.92.06-1.12.11-2.25.16-3.37v-.05c.02-.43-.06-.8-.36-1.16-.19-.23-.3-.61-.29-.92.03-.89.1-1.79.22-2.67.58-4.02 1.65-7.93 2.91-11.79 1.32-4.01 2.93-7.9 4.9-11.66 1.62-3.1 3.33-6.14 5.55-8.87.7-.86 1.46-1.7 2.29-2.43l.23-.2c.34-.3.67-.59.97-.94.4-.47.82-.92 1.25-1.37l.51-.54c.07-.07.14-.14.21-.22.1-.11.21-.21.31-.33.21-.24.41-.49.61-.73.4-.49.8-.98 1.24-1.43.73-.76 1.51-1.49 2.33-2.17.22-.18.43-.36.65-.54 1.24-1.03 2.49-2.07 3.81-2.99 3.05-2.13 6.32-3.89 9.72-5.41 2.89-1.29 5.86-2.34 8.91-3.18 3.36-.92 6.8-1.27 10.25-1.51h.08c.28-.02.56-.03.72-.33h-.01.5l.26.06c.18.05.37.09.55.1 1.59.01 3.17.01 4.76 0 .18 0 .37-.05.55-.1l.26-.06h.5c.15.29.42.31.69.33h.11l.44.03c.58.04 1.16.09 1.73.18.38.06.76.13 1.15.19 2.15.35 4.3.7 6.44 1.13 4.85.96 9.47 2.66 13.85 4.92 2.45 1.27 4.8 2.74 7.11 4.25 2.12 1.39 4.07 3.02 5.9 4.8 1.81 1.76 3.4 3.69 4.91 5.7.39.51.81 1.07.93 1.67.14.65.51.89 1.01 1.06.51.16.88.48 1.19.88.61.78 1.22 1.57 1.83 2.35l1.56 2.01c.36.46.67.92.25 1.46.15.2.3.4.44.59.31.4.6.79.88 1.2.38.56.73 1.13 1.04 1.72l.6 1.14c.69 1.3 1.38 2.6 1.98 3.93.59 1.3 1.08 2.64 1.57 3.98.12.34.25.67.37 1.01.31.84.61 1.69.82 2.55.38 1.58.74 3.16 1.1 4.75.17.73.33 1.46.5 2.19.06.27.15.54.25.8.24.66.56.76 1.12.34.1-.07.19-.17.27-.26l.15-.15c.24-.22.48-.45.71-.68.52-.5 1.05-1.01 1.6-1.48.66-.56 1.44-.43 1.93.29.2.29.3.67.4 1.02.01.04.02.09.04.13.07.24.1.5.13.75 0 .08.02.16.03.24l.12.79c.1.62.19 1.24.22 1.86.03.67.12 1.25.56 1.79.42.5.67 1.09.64 1.77 0 .11-.01.22-.02.33-.04.67-.07 1.34.28 1.96.05.09.07.23.04.33-.15.53.03.98.26 1.44.06.12.07.27.09.41 0 .11.02.22.05.32.09.34.2.67.3 1l.18.58v.84c-.17.44-.35.89-.52 1.33-.42 1.06-.83 2.13-1.25 3.19-.76 1.93-1.19 3.95-1.42 6.01-.22 1.91-.51 3.82-.82 5.72a41 41 0 0 1-.72 3.45c-.22.89-.51 1.77-.82 2.64-.19.52-.39 1.03-.6 1.54-.18.44-.36.89-.53 1.34-.49 1.32-1.04 2.59-2.06 3.61-.49.5-.68 1.13-.57 1.85.06.4.07.81.09 1.21v.2c.01.22.01.43 0 .65 0 .4-.02.8.05 1.19.45 2.71-.17 5.28-.97 7.82-.25.79-.54 1.58-.83 2.36-.34.92-.68 1.84-.96 2.78-.32 1.11-.84 2.1-1.36 3.1-.08.16-.17.32-.25.48-.51.99-.97 2-1.2 3.11-.24 1.17-.55 2.34-.98 3.46-.03.09-.07.18-.1.26-.44 1.14-.87 2.27-1.02 3.5-.02.17-.07.33-.11.5-.01.05-.03.1-.04.16-.17.63-.46 1.19-.95 1.64-.18.17-.33.38-.43.6-.4.86-.79 1.73-1.15 2.61-.05.12-.1.25-.16.38-.22.5-.43 1.02-.44 1.52-.01.84-.26 1.52-.68 2.2-.15.23-.27.49-.35.75-.39 1.31-.76 2.63-1.13 3.95-.04.15-.06.3-.08.45-.01.1-.02.19-.04.29-.03.18-.05.36-.08.55-.05.43-.11.85-.26 1.24-.38.96-.57 1.95-.55 2.95.05 1.91-.39 3.69-.99 5.49-.44 1.31-.67 2.69-.58 4.12.07.95-.02 1.95-.91 2.57-.57.41-.67.89-.38 1.45.39.74.28 1.47.07 2.2-.09.32-.21.62-.33.93-.06.16-.12.32-.18.49-.05.15-.12.3-.18.46-.15.34-.29.69-.33 1.04-.11 1.09-.51 2.07-.91 3.05-.1.25-.21.51-.3.76-.15.39-.27.79-.37 1.2l-.48 1.95c-.18.76-.37 1.52-.56 2.28-.12.46-.24.92-.37 1.39-.12.43-.24.85-.35 1.28-.07.26-.12.52-.17.78-.08.4-.17.79-.29 1.18-.16.51-.38 1-.6 1.49-.05.12-.1.24-.16.35-.12.29-.26.57-.39.85-.24.5-.48 1-.66 1.52-.2.57-.39 1.14-.58 1.7-.8 2.37-1.61 4.73-2.64 7.02-.34.76-.67 1.55-.85 2.36-.13.6-.21 1.22-.28 1.83-.02.19-.04.37-.07.56ZM136.06 530.92v-49.56h38.09l-3.95 10.8h-18.71v10.03h15.06l-3.95 10.82h-11.12v17.9h-15.43Zm58.25-49.56h-15.43v49.56h15.43zm10.61 49.56v-49.56h38.09l-3.95 10.8h-18.71v10.03h15.06l-3.95 10.82h-11.12v17.9h-15.43Zm55.95-36.83 6.17 20.65H254.9l5.96-20.65h.02Zm-7.78-12.75-18.06 49.56h15.2l1.92-6.66h17.44l2.01 6.66h15.59l-18.06-49.56h-16.05Z" />
    </svg>
  )
}

function RenderStickerCard({ card, isFront, dragHandlers, style, swipeDir, isMini = false }: {
  card: DiscoverCard
  isFront: boolean
  dragHandlers?: any
  style?: React.CSSProperties
  swipeDir?: 'like' | 'skip' | null
  isMini?: boolean
}) {
  const details = getStickerDetails(card.featured_sticker)
  const isShiny = details.rarity === 'shiny'
  const isLegendary = details.rarity === 'legendary'

  const cleanedCode = card.featured_sticker.trim().toUpperCase()
  const codeMatch = cleanedCode.match(/^([A-Z]+)\s*(\d+)$/)
  const prefix = codeMatch ? codeMatch[1] : cleanedCode
  const numStr = codeMatch ? codeMatch[2] : ''
  const num = numStr ? parseInt(numStr, 10) : 0

  const isSvg = prefix !== 'FWC' && num > 20

  return (
    <div
      className={`td-card ${isFront ? 'td-card-front' : 'td-card-back'} rarity-${details.rarity} ${isMini ? 'sticker-card-mini' : ''}`}
      style={{
        background: details.color,
        ...style
      }}
      {...(isFront ? dragHandlers : {})}
    >
      {/* Holographic effects for Shiny/Legendary */}
      <div className="sticker-hologram" />
      {(isLegendary || isShiny) && <div className="sticker-sparkles" />}
      <div className="sticker-border-glow" />

      {/* Official Panini double-border Inner Sticker */}
      <div className="panini-sticker-inner">
        {/* Center: Player/Emblem Image Container */}
        <div className={`panini-image-container-v2 ${details.position === 'Escudo' ? 'panini-emblem-mode' : ''}`}>
          {/* eslint-disable-next-line @next/next-eslint/no-img-element */}
          <img src={details.photo} alt={details.name} className="panini-player-image-v2" />
        </div>


      </div>

      {/* Collector Info Banner (Hide on Mini cards) */}
      {!isMini && (
        <div className="collector-banner">
          <div className="collector-avatar">
            {card.avatar_url ? (
              // eslint-disable-next-line @next/next-eslint/no-img-element
              <img src={card.avatar_url} alt={card.display_name} />
            ) : (
              <span>{card.display_name[0].toUpperCase()}</span>
            )}
          </div>
          <div className="collector-info">
            <div className="collector-row">
              <span className="collector-name">{card.display_name}</span>
              {card.distance_km != null && (
                <span className="collector-dist"> · {card.distance_km.toFixed(1)} km</span>
              )}
            </div>
            <div className="collector-meta">
              {card.neighborhood && <span>{card.neighborhood}</span>}
              {card.score > 0 && <span className="collector-score"> · {card.score} em comum</span>}
            </div>
          </div>
        </div>
      )}

      {/* Stamp TROCA / PULAR */}
      {isFront && swipeDir === 'like' && (
        <div className="td-stamp td-stamp-like" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          TROCA! <HeartIcon size={24} fill="var(--verde)" />
        </div>
      )}
      {isFront && swipeDir === 'skip' && (
        <div className="td-stamp td-stamp-skip" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          PULAR <XIcon size={24} />
        </div>
      )}
    </div>
  )

}


export function DiscoverClient({ initialLat, initialLng, initialRadius }: DiscoverClientProps) {
  const router = useRouter()

  const [lat, setLat]       = useState<number | null>(initialLat)
  const [lng, setLng]       = useState<number | null>(initialLng)
  const [radius, setRadius] = useState(initialRadius)
  const [showRadiusPanel, setShowRadiusPanel] = useState(false)
  const [locating, setLocating] = useState(false)
  const [users, setUsers]   = useState<DiscoverCard[]>([])
  const [loading, setLoading] = useState(false)
  const [exhausted, setExhausted] = useState(false)
  const [match, setMatch]   = useState<DiscoverCard | null>(null)
  const [toast, setToast]   = useState<string | null>(null)
  const [swiping, setSwiping] = useState(false)
  const [lastSwiped, setLastSwiped] = useState<{ card: DiscoverCard; action: 'like' | 'skip' } | null>(null)
  const [boostActive, setBoostActive] = useState(false)

  // drag state
  const cardRef  = useRef<HTMLDivElement>(null)
  const drag     = useRef({ on: false, x0: 0, y0: 0 })
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [flyOut, setFlyOut] = useState<'like' | 'skip' | null>(null)
  const isFetching = useRef(false)

  const swipeDir = offset.x > 40 ? 'like' : offset.x < -40 ? 'skip' : null

  // ── Fetch ──────────────────────────────────────────────────
  const fetchUsers = useCallback(async (la: number, lo: number, km: number) => {
    if (isFetching.current) return
    isFetching.current = true
    setLoading(true); setExhausted(false)
    try {
      const r = await fetch(`/api/discover?lat=${la}&lng=${lo}&radius=${km}&limit=20`)
      const j = await r.json()
      const rawUsers = j.users ?? []
      
      // Flatmap users to their individual trading stickers
      const mapped = rawUsers.flatMap((u: any) => {
        const stickers = (u.stickers_i_receive && u.stickers_i_receive.length > 0)
          ? u.stickers_i_receive
          : (u.stickers_i_give ?? [])
        if (stickers.length === 0) return []
        return stickers.map((code: string) => ({
          ...u,
          card_id: `${u.user_id}-${code}`,
          featured_sticker: code,
        }))
      })

      setUsers(mapped)
      if (!mapped.length) setExhausted(true)
    } catch { showToast('Erro ao buscar') }
    finally { setLoading(false); isFetching.current = false }
  }, [])

  useEffect(() => {
    if (lat != null && lng != null) fetchUsers(lat, lng, radius)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lng, radius])

  // ── GPS ────────────────────────────────────────────────────
  const handleLocate = () => {
    if (!navigator.geolocation) return showToast('GPS não suportado')
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        setLat(coords.latitude); setLng(coords.longitude); setLocating(false)
        fetch('/api/profile/location', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lat: coords.latitude, lng: coords.longitude, geo_radius_km: radius }),
        }).catch(() => {})
      },
      () => { setLocating(false); showToast('Localização negada') },
      { timeout: 10000 }
    )
  }

  // ── Swipe logic ────────────────────────────────────────────
  const doSwipe = useCallback(async (action: 'like' | 'skip') => {
    if (swiping || !users[0]) return
    const current = users[0]
    setSwiping(true)
    setFlyOut(action)
    setLastSwiped({ card: current, action })
    try {
      const r = await fetch('/api/swipe', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target_user_id: current.user_id, action }),
      })
      const j = await r.json()
      if (action === 'like' && j.matched) setMatch(current)
    } catch { /**/ }
    await new Promise(r => setTimeout(r, 420))
    setOffset({ x: 0, y: 0 }); setFlyOut(null)
    setUsers(prev => { const n = prev.slice(1); if (!n.length) setExhausted(true); return n })
    setSwiping(false)
  }, [swiping, users])

  const handleUndo = useCallback(async () => {
    if (!lastSwiped || swiping) return
    const { card } = lastSwiped
    setSwiping(true)
    setUsers(prev => [card, ...prev])
    setExhausted(false)
    setLastSwiped(null)
    showToast('Voltou! Ação desfeita.')
    setSwiping(false)
  }, [lastSwiped, swiping])

  const handleSuperLike = useCallback(async () => {
    if (swiping || !users[0]) return
    const current = users[0]
    setSwiping(true)
    setFlyOut('like')
    setLastSwiped({ card: current, action: 'like' })
    showToast('Super Troca enviada!')
    await new Promise(r => setTimeout(r, 420))
    setOffset({ x: 0, y: 0 }); setFlyOut(null)
    setMatch(current)
    setUsers(prev => { const n = prev.slice(1); if (!n.length) setExhausted(true); return n })
    setSwiping(false)
  }, [swiping, users])

  const handleBoost = useCallback(() => {
    if (boostActive) {
      showToast('Boost já está ativo!')
      return
    }
    setBoostActive(true)
    showToast('Boost Ativado! Seu perfil está em destaque por 30 min.')
    setTimeout(() => {
      setBoostActive(false)
    }, 15000)
  }, [boostActive])

  // ── Pointer drag ───────────────────────────────────────────
  const onPDown = (e: React.PointerEvent) => {
    if (swiping || !users[0]) return
    drag.current = { on: true, x0: e.clientX, y0: e.clientY }
    cardRef.current?.setPointerCapture(e.pointerId)
  }
  const onPMove = (e: React.PointerEvent) => {
    if (!drag.current.on) return
    setOffset({ x: e.clientX - drag.current.x0, y: e.clientY - drag.current.y0 })
  }
  const onPUp = () => {
    if (!drag.current.on) return
    drag.current.on = false
    if (Math.abs(offset.x) > 90) doSwipe(offset.x > 0 ? 'like' : 'skip')
    else setOffset({ x: 0, y: 0 })
  }

  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2500) }

  // ── Card style ─────────────────────────────────────────────
  const cardTransform = (): React.CSSProperties => {
    if (flyOut === 'like') return { transform: 'translate(130vw,-15vh) rotate(28deg)', transition: 'transform 0.42s ease-in' }
    if (flyOut === 'skip') return { transform: 'translate(-130vw,-15vh) rotate(-28deg)', transition: 'transform 0.42s ease-in' }
    const rot = offset.x * 0.065
    return {
      transform: `translate(${offset.x}px,${offset.y * 0.25}px) rotate(${rot}deg)`,
      transition: drag.current.on ? 'none' : 'transform 0.4s cubic-bezier(0.25,1,0.5,1)',
    }
  }

  const cur   = users[0]
  const next  = users[1]

  const dragHandlers = {
    onPointerDown: onPDown,
    onPointerMove: onPMove,
    onPointerUp: onPUp,
    onPointerCancel: onPUp,
  }

  // ── NO LOCATION ────────────────────────────────────────────
  if (!lat && !lng && !loading) return (
    <div className="td-noloc">
      <div className="td-noloc-glow" />
      <span className="td-noloc-icon" style={{ color: 'var(--verde)', display: 'inline-flex', justifyContent: 'center', marginBottom: 12 }}>
        <MapPinIcon size={64} />
      </span>
      <h2>Onde você está?</h2>
      <p>Ative sua localização para descobrir colecionadores perto de você.</p>
      <button className="td-loc-btn" onClick={handleLocate} disabled={locating} id="btn-ativar-loc">
        {locating ? <><span className="td-spin"/>Localizando…</> : <><GpsIcon size={18} /> Ativar localização</>}
      </button>
      <button 
        className="td-loc-btn" 
        onClick={() => {
          setLat(-22.9714)
          setLng(-43.1824)
          fetch('/api/profile/location', {
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lat: -22.9714, lng: -43.1824, geo_radius_km: radius }),
          }).catch(() => {})
        }} 
        id="btn-simular-loc"
        style={{
          marginTop: 8,
          background: 'rgba(255, 255, 255, 0.08)',
          color: '#ffffff',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          boxShadow: 'none'
        }}
      >
        Simular Localização (RJ)
      </button>
      <Styles/>
    </div>
  )

  return (
    <div className="td-root">

      {/* ─── TOP BAR ──────────────────────────────────────── */}
      <div className="td-topbar">
        <button className="td-icon-btn" onClick={() => setShowRadiusPanel(v=>!v)} id="btn-radius">
          <span className="td-icon-btn-inner" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <MapPinIcon size={14} className="text-verde" /> {radius}km
          </span>
        </button>

        <div className="td-logo">
          <span className="td-logo-a">Stick</span><span className="td-logo-b">Track</span>
        </div>

        <button className="td-icon-btn" onClick={handleLocate} disabled={locating} id="btn-gps">
          <span className="td-icon-btn-inner" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            {locating ? <span className="td-spin" /> : <SettingsIcon size={16} />}
          </span>
        </button>
      </div>

      {/* ─── RADIUS PANEL ─────────────────────────────────── */}
      {showRadiusPanel && (
        <div className="td-radius-panel">
          <p className="td-rp-label">Raio de busca</p>
          <div className="td-rp-chips">
            {RADIUS_OPTIONS.map(km => (
              <button
                key={km}
                className={`td-rp-chip ${radius===km?'active':''}`}
                onClick={() => { setRadius(km); setShowRadiusPanel(false) }}
              >{km}km</button>
            ))}
          </div>
        </div>
      )}

      {/* ─── CARD STAGE ───────────────────────────────────── */}
      <div className={`td-stage ${boostActive ? 'stage-boosted' : ''}`}>

        {/* Loading state */}
        {loading && (
          <div className="td-state-card">
            <div className="td-loader-rings">
              {[1,2,3].map(i=>(
                <div key={i} className="td-lr" style={{'--i':i}as React.CSSProperties}/>
              ))}
            </div>
            <p>Buscando perto de você…</p>
          </div>
        )}

        {/* Empty state */}
        {!loading && exhausted && (
          <div className="td-state-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <GlobeIcon size={56} style={{ color: 'var(--muted)', marginBottom: 12 }} />
            <h3>Sem figurinhas aqui</h3>
            <p>Nenhum colecionador em {radius}km com figurinhas compatíveis.</p>
            <button
              className="td-rp-chip active"
              style={{marginTop:16,padding:'10px 22px'}}
              onClick={()=>setRadius(Math.min(radius*2,200))}
            >Ampliar para {Math.min(radius*2,200)}km</button>
            <button
              className="td-rp-chip"
              style={{
                marginTop:12,
                padding:'10px 22px',
                background: 'transparent',
                border: '1px solid var(--borda)',
                color: 'var(--texto-2)',
              }}
              onClick={async () => {
                try {
                  const res = await fetch('/api/swipe', { method: 'DELETE' })
                  if (res.ok) {
                    showToast('Simulação resetada!')
                    if (lat != null && lng != null) {
                      fetchUsers(lat, lng, radius)
                    }
                  } else {
                    showToast('Erro ao resetar')
                  }
                } catch {
                  showToast('Erro ao resetar')
                }
              }}
            >Resetar Simulação</button>
          </div>
        )}

        {/* Cards */}
        {!loading && !exhausted && cur && (
          <div className="td-cards-wrap">

            {/* Card de fundo (próximo) */}
            {next && (
              <RenderStickerCard
                card={next}
                isFront={false}
                style={{
                  transform: 'scale(0.94) translateY(10px)',
                  filter: 'brightness(0.65)',
                  zIndex: 1,
                }}
              />
            )}

            {/* Card principal (arrastável) */}
            <RenderStickerCard
              card={cur}
              isFront={true}
              dragHandlers={dragHandlers}
              style={{ ...cardTransform() }}
              swipeDir={swipeDir}
            />
          </div>
        )}
      </div>

      {/* ─── ACTION BUTTONS ───────────────────────────────── */}
      {!loading && !exhausted && cur && (
        <div className="td-actions">
          {/* Undo */}
          <button 
            className="td-btn td-btn-sm td-btn-undo" 
            onClick={handleUndo} 
            disabled={!lastSwiped || swiping} 
            aria-label="Desfazer" 
            title={lastSwiped ? "Desfazer último swipe" : "Nada para desfazer"}
          >
            <UndoIcon size={18} />
          </button>
          {/* Skip */}
          <button className="td-btn td-btn-md td-btn-skip" onClick={()=>doSwipe('skip')} disabled={swiping} id="btn-skip" aria-label="Pular">
            <XIcon size={24} />
          </button>
          {/* Super like */}
          <button 
            className="td-btn td-btn-sm td-btn-star" 
            onClick={handleSuperLike} 
            disabled={swiping} 
            aria-label="Super troca" 
            title="Super Like"
          >
            <StarIcon size={18} fill="var(--azul)" />
          </button>
          {/* Like */}
          <button className="td-btn td-btn-lg td-btn-like" onClick={()=>doSwipe('like')} disabled={swiping} id="btn-like" aria-label="Quero trocar">
            <HeartIcon size={30} fill="var(--verde)" />
          </button>
          {/* Boost */}
          <button 
            className={`td-btn td-btn-sm td-btn-boost ${boostActive ? 'boost-pulse' : ''}`} 
            onClick={handleBoost} 
            aria-label="Boost" 
            title="Ativar Boost"
          >
            <ZapIcon size={18} fill={boostActive ? "var(--ouro)" : "currentColor"} />
          </button>
        </div>
      )}

      {/* ─── MATCH OVERLAY ────────────────────────────────── */}
      {match && (
        <div className="td-match-overlay" onClick={()=>setMatch(null)}>
          <div className="td-match-card" onClick={e=>e.stopPropagation()}>
            <div className="td-match-glow"/>
            <div className="td-match-icon" style={{ display: 'flex', justifyContent: 'center', color: 'var(--ouro)', marginBottom: 12 }}>
              <CardsIcon size={72} />
            </div>
            <div className="td-match-badge">É UMA TROCA!</div>

            {/* Sticker preview */}
            <div className="td-match-sticker-container" style={{ margin: '16px 0 24px' }}>
              <RenderStickerCard 
                card={match} 
                isFront={false} 
                isMini={true}
                style={{ 
                  position: 'relative', 
                  width: '180px', 
                  height: '260px', 
                  margin: '0 auto', 
                  transform: 'none', 
                  pointerEvents: 'none' 
                }} 
              />
            </div>

            <h2 className="td-match-title">
              Você e <span>{match.display_name}</span><br/>podem trocar!
            </h2>
            <p className="td-match-sub">Combinem a troca agora pelo chat.</p>
            <button className="td-match-chat" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }} onClick={()=>router.push(`/chat?with=${match.user_id}`)}>
              <MessageIcon size={18} fill="black" /> Abrir Chat
            </button>
            <button className="td-match-pass" onClick={()=>setMatch(null)}>
              Continuar descobrindo
            </button>
          </div>
        </div>
      )}

      {/* Toast */}
      <div className={`toast ${toast?'show':''}`} role="status">{toast}</div>

      <Styles/>
    </div>
  )
}

// ── Estilos separados em componente para não poluir ────────
function Styles() {
  return (
    <style>{`
      /* ── ROOT ─────────────────────────────────────────── */
      .td-root {
        height: 100svh;
        display: flex; flex-direction: column;
        background: #000;
        overflow: hidden;
        touch-action: none;
        user-select: none; -webkit-user-select: none;
      }

      /* ── NO LOCATION ─────────────────────────────────── */
      .td-noloc {
        height: 100svh; background: var(--fundo);
        display: flex; flex-direction: column;
        align-items: center; justify-content: center;
        text-align: center; padding: 32px; gap: 16px; position: relative;
      }
      .td-noloc-glow {
        position: absolute; top: 35%; left: 50%; transform: translate(-50%,-50%);
        width: 300px; height: 300px;
        background: radial-gradient(circle, rgba(0,200,83,0.18) 0%, transparent 70%);
        pointer-events: none;
      }
      .td-noloc-icon { font-size: 72px; animation: floatUp 3s ease-in-out infinite; }
      @keyframes floatUp { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
      .td-noloc h2 { font-size: 26px; font-weight: 700; }
      .td-noloc p  { font-size: 15px; color: var(--texto-2); line-height: 1.6; max-width: 280px; }
      .td-loc-btn {
        background: var(--verde); color: #000; border: none;
        border-radius: 99px; padding: 16px 36px;
        font-size: 16px; font-weight: 700; cursor: pointer;
        font-family: var(--font-body);
        box-shadow: 0 0 32px rgba(0,200,83,0.4);
        display: flex; align-items: center; gap: 8px;
        transition: transform 0.15s;
      }
      .td-loc-btn:active { transform: scale(0.96); }
      .td-loc-btn:disabled { opacity: 0.6; }

      /* ── TOP BAR ─────────────────────────────────────── */
      .td-topbar {
        display: flex; align-items: center; justify-content: space-between;
        padding: calc(var(--safe-area-inset-top, 0px) + 12px) 20px 8px;
        background: #000;
        flex-shrink: 0;
        z-index: 10;
      }

      .td-logo {
        font-family: var(--font-display);
        font-size: 24px; letter-spacing: 2px;
      }
      .td-logo-a { color: var(--ouro); }
      .td-logo-b { color: var(--verde); }

      .td-icon-btn {
        background: none; border: none; cursor: pointer; padding: 0;
      }
      .td-icon-btn-inner {
        display: flex; align-items: center; gap: 4px;
        background: rgba(255,255,255,0.08);
        border: 1px solid rgba(255,255,255,0.12);
        border-radius: 99px; padding: 7px 14px;
        font-size: 13px; font-weight: 600; color: #fff;
        font-family: var(--font-body);
      }
      .td-icon-btn:disabled .td-icon-btn-inner { opacity: 0.5; }

      /* ── RADIUS PANEL ────────────────────────────────── */
      .td-radius-panel {
        background: rgba(20,20,20,0.97);
        border-bottom: 1px solid rgba(255,255,255,0.08);
        padding: 14px 20px;
        flex-shrink: 0;
        animation: slideDown 0.2s ease;
      }
      @keyframes slideDown { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
      .td-rp-label { font-size: 11px; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px; }
      .td-rp-chips { display: flex; gap: 8px; flex-wrap: wrap; }
      .td-rp-chip {
        background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.12);
        border-radius: 99px; padding: 7px 16px;
        font-size: 13px; font-weight: 600; color: rgba(255,255,255,0.7);
        cursor: pointer; font-family: var(--font-body); transition: all 0.15s;
      }
      .td-rp-chip.active {
        background: rgba(0,200,83,0.2); border-color: var(--verde); color: var(--verde);
      }
      .td-rp-chip:active { transform: scale(0.94); }

      /* ── STAGE ───────────────────────────────────────── */
      .td-stage {
        flex: 1; position: relative; overflow: hidden;
        display: flex; align-items: center; justify-content: center;
        min-height: 0;
      }

      /* ── CARDS ───────────────────────────────────────── */
      .td-cards-wrap {
        position: absolute; inset: 0;
        display: flex; align-items: center; justify-content: center;
      }

      .td-card {
        position: absolute;
        width: calc(100% - 24px);
        max-width: 350px;
        height: auto;
        aspect-ratio: 2 / 3;
        border-radius: 20px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 16px;
        box-sizing: border-box;
        border: 1px solid rgba(255,255,255,0.1);
        transition: all 0.3s ease;
      }

      .td-card-back {
        transform: scale(0.94) translateY(10px);
        z-index: 1;
        filter: brightness(0.65);
      }

      .td-card-front {
        z-index: 2;
        cursor: grab;
        touch-action: none;
        box-shadow: 0 24px 64px rgba(0,0,0,0.8);
      }
      .td-card-front:active { cursor: grabbing; }

      /* Rarity specific cards */
      .td-card.rarity-standard {
        border: 2px solid rgba(255,255,255,0.2);
        box-shadow: 0 8px 24px rgba(0,0,0,0.4), inset 0 0 15px rgba(255,255,255,0.05);
      }
      .td-card.rarity-shiny {
        border: 2px solid rgba(0, 180, 255, 0.6);
        box-shadow: 0 12px 32px rgba(0, 180, 255, 0.25), inset 0 0 20px rgba(0, 180, 255, 0.15);
      }
      .td-card.rarity-legendary {
        border: 2.5px solid var(--ouro);
        box-shadow: 0 16px 40px rgba(255, 215, 0, 0.3), inset 0 0 30px rgba(255, 215, 0, 0.2);
      }

      /* Glow overlay */
      .sticker-border-glow {
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        z-index: 8;
        opacity: 0.6;
      }
      .rarity-shiny .sticker-border-glow {
        box-shadow: inset 0 0 10px rgba(0, 180, 255, 0.6);
      }
      .rarity-legendary .sticker-border-glow {
        box-shadow: inset 0 0 14px var(--ouro);
      }

      /* Hologram effect */
      .sticker-hologram {
        position: absolute;
        inset: 0;
        background: linear-gradient(
          115deg,
          transparent 30%,
          rgba(255, 255, 255, 0.12) 45%,
          rgba(255, 255, 255, 0.25) 50%,
          rgba(255, 255, 255, 0.12) 55%,
          transparent 70%
        );
        background-size: 200% 200%;
        background-position: 0% 0%;
        pointer-events: none;
        z-index: 5;
        mix-blend-mode: overlay;
        opacity: 0.75;
        animation: holoShimmer 5s ease infinite;
      }
      @keyframes holoShimmer {
        0% { background-position: 0% 0%; }
        50% { background-position: 100% 100%; }
        100% { background-position: 0% 0%; }
      }

      /* Sparkles effect */
      .sticker-sparkles {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 6;
        opacity: 0;
        mix-blend-mode: color-dodge;
        background-image: 
          radial-gradient(circle, #fff 10%, transparent 20%),
          radial-gradient(circle, #fff 15%, transparent 25%),
          radial-gradient(circle, #fff 12%, transparent 22%);
        background-size: 20px 20px, 30px 30px, 25px 25px;
        background-position: 10% 20%, 50% 60%, 80% 30%;
        animation: sparkleAnim 3s linear infinite;
      }
      .rarity-shiny .sticker-sparkles {
        opacity: 0.45;
      }
      .rarity-legendary .sticker-sparkles {
        opacity: 0.8;
        background-image: 
          radial-gradient(circle, var(--ouro) 15%, transparent 25%),
          radial-gradient(circle, #fff 12%, transparent 22%),
          radial-gradient(circle, var(--ouro) 10%, transparent 20%);
        animation: sparkleAnim 2s linear infinite;
      }
      @keyframes sparkleAnim {
        0% { transform: translateY(0); opacity: 0.3; }
        50% { opacity: 0.8; }
        100% { transform: translateY(-20px); opacity: 0.3; }
      }

      /* --- PANINI STICKER INNER & BORDER --- */
      .panini-sticker-inner {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        width: 100%;
        height: calc(100% - 56px); /* Room for collector banner */
        border: 3.5px solid #ffffff;
        border-radius: 12px;
        padding: 8px;
        box-sizing: border-box;
        position: relative;
        z-index: 9;
        background: transparent;
        overflow: hidden;
      }

      /* Watermark "26" Background (Behind player) */
      .panini-bg-watermark {
        position: absolute;
        top: 24px;
        left: 0;
        right: 0;
        bottom: 80px;
        display: flex;
        justify-content: center;
        align-items: center;
        font-family: 'Outfit', 'Impact', sans-serif;
        font-weight: 900;
        font-size: 260px;
        line-height: 1;
        pointer-events: none;
        user-select: none;
        opacity: 0.38;
        z-index: 1;
        overflow: hidden;
      }
      .panini-wm-2 {
        color: #007f2d;
        transform: translateX(15px);
      }
      .panini-wm-6 {
        color: #e5231c;
        transform: translateX(-15px);
      }

      /* Top-Left Code Badge */
      .panini-code-badge {
        position: absolute;
        top: 8px;
        left: 8px;
        background: #ffffff;
        color: #000000;
        font-family: 'Outfit', 'Inter', sans-serif;
        font-weight: 900;
        font-size: 11px;
        padding: 2px 6px;
        border-radius: 5px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.15);
        z-index: 10;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      /* Top-Right FIFA Logo */
      .panini-fifa-logo-wrap {
        position: absolute;
        top: 6px;
        right: 8px;
        z-index: 10;
      }
      .panini-fifa-svg {
        width: 26px;
        height: auto;
        color: #ffffff;
        filter: drop-shadow(0 2px 4px rgba(0,0,0,0.15));
      }

            /* Center Image Container */
      .panini-image-container-v2 {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        border-radius: inherit;
        overflow: hidden;
        border: none;
        background: transparent;
        box-shadow: none;
        margin-top: 0;
      }
      .panini-player-image-v2 {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center;
        transition: transform 0.3s ease;
      }
      .td-card:hover .panini-player-image-v2 {
        transform: scale(1.05);
      }

      /* Team Crest Special Contain Layout */
      .panini-emblem-mode {
        background: transparent;
        border: none;
        box-shadow: none;
      }
      .panini-emblem-mode .panini-player-image-v2 {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

            /* Bottom Details Capsule */
      .panini-footer-v2 {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 5px;
        margin-top: auto;
        z-index: 10;
        position: relative;
      }
      .panini-capsule {
        background: #0e2029;
        border: 1.5px solid rgba(255, 255, 255, 0.2);
        border-radius: 10px;
        padding: 5px 8px;
        text-align: center;
        box-shadow: 0 3px 8px rgba(0,0,0,0.2);
      }
      .panini-capsule-name {
        font-family: 'Outfit', 'Inter', sans-serif;
        font-weight: 800;
        font-size: 14px;
        color: #ffffff;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        line-height: 1.2;
      }
      .panini-capsule-stats {
        font-family: 'Inter', sans-serif;
        font-weight: 600;
        font-size: 9px;
        color: rgba(255, 255, 255, 0.8);
        margin-top: 2px;
        letter-spacing: 0.2px;
      }
      .panini-stat-dot {
        color: var(--verde);
        font-weight: bold;
        margin: 0 2px;
      }

      /* Under-capsule Footer Row */
      .panini-footer-subrow {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 2px;
      }
      .panini-club-text {
        font-family: 'Inter', sans-serif;
        font-weight: 800;
        font-size: 9px;
        color: #ffffff;
        text-shadow: 0 1px 2px rgba(0,0,0,0.5);
        text-transform: uppercase;
        letter-spacing: 0.3px;
        max-width: 65%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      /* Pure CSS Panini Stamp */
      .panini-brand-stamp {
        background: #ffeb3b;
        border: 1px solid #d32f2f;
        border-radius: 2px;
        display: flex;
        align-items: center;
        padding: 1px 4px;
        gap: 3px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.15);
      }
      .panini-knight-box {
        width: 8px;
        height: 8px;
        background: #d32f2f;
        border-radius: 1px;
        position: relative;
      }
      .panini-knight-box::after {
        content: '';
        position: absolute;
        top: 2px;
        left: 2px;
        width: 4px;
        height: 4px;
        background: #ffeb3b;
        clip-path: polygon(50% 0%, 0% 100%, 100% 100%);
      }
      .panini-brand-txt {
        font-family: 'Impact', 'Outfit', sans-serif;
        font-weight: 900;
        font-size: 9px;
        color: #d32f2f;
        letter-spacing: 0.5px;
      }

      /* Collector Banner */
      .collector-banner {
        display: flex;
        align-items: center;
        gap: 10px;
        background: rgba(14, 20, 32, 0.75);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        padding: 8px 12px;
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        z-index: 10;
        position: relative;
        width: 100%;
        box-sizing: border-box;
      }
      .collector-avatar {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        overflow: hidden;
        background: linear-gradient(135deg, var(--azul), var(--verde));
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        border: 1.5px solid rgba(255,255,255,0.2);
      }
      .collector-avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .collector-avatar span {
        font-weight: 700;
        font-size: 14px;
        color: #fff;
      }
      .collector-info {
        display: flex;
        flex-direction: column;
        min-width: 0;
        text-align: left;
      }
      .collector-row {
        display: flex;
        align-items: center;
        font-size: 13px;
        font-weight: 600;
        color: #fff;
      }
      .collector-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .collector-dist {
        color: var(--verde);
        white-space: nowrap;
        margin-left: 4px;
      }
      .collector-meta {
        display: flex;
        align-items: center;
        font-size: 11px;
        color: rgba(255,255,255,0.5);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .collector-score {
        color: var(--ouro);
      }

      /* Mini Card Overrides */
      .sticker-card-mini {
        width: 160px !important;
        height: 240px !important;
        aspect-ratio: 2 / 3 !important;
        padding: 6px !important;
        border-radius: 12px !important;
      }
      .sticker-card-mini .panini-sticker-inner {
        height: 100% !important;
        padding: 4px !important;
        border-width: 2px !important;
        border-radius: 8px !important;
      }
      .sticker-card-mini .panini-code-badge {
        font-size: 8px !important;
        padding: 1px 4px !important;
        top: 4px !important;
        left: 4px !important;
        border-radius: 3px !important;
      }
      .sticker-card-mini .panini-fifa-logo-wrap {
        top: 4px !important;
        right: 4px !important;
      }
      .sticker-card-mini .panini-fifa-svg {
        width: 16px !important;
      }
      .sticker-card-mini .panini-right-col {
        top: 25px !important;
        right: 4px !important;
        gap: 3px !important;
      }
      .sticker-card-mini .panini-flag-circle {
        width: 14px !important;
        height: 14px !important;
      }
      .sticker-card-mini .panini-vertical-code {
        font-size: 8px !important;
      }
            .sticker-card-mini .panini-image-container-v2 {
        position: absolute !important;
        inset: 0 !important;
        width: 100% !important;
        height: 100% !important;
        border: none !important;
        background: transparent !important;
        margin-top: 0 !important;
        border-radius: inherit !important;
        box-shadow: none !important;
      }
      .sticker-card-mini .panini-bg-watermark {
        font-size: 140px !important;
        top: 10px !important;
      }
      .sticker-card-mini .panini-capsule {
        padding: 2px 4px !important;
        border-radius: 6px !important;
        border-width: 1px !important;
      }
      .sticker-card-mini .panini-capsule-name {
        font-size: 10px !important;
      }
      .sticker-card-mini .panini-capsule-stats {
        font-size: 7px !important;
      }
      .sticker-card-mini .panini-club-text {
        font-size: 7px !important;
      }
      .sticker-card-mini .panini-brand-txt {
        font-size: 7px !important;
      }
      .sticker-card-mini .panini-brand-stamp {
        padding: 0 2px !important;
      }
      .sticker-card-mini .panini-knight-box {
        width: 6px !important;
        height: 6px !important;
      }

      /* Stamps */
      .td-stamp {
        position: absolute; top: 36px;
        font-family: var(--font-display);
        font-size: 28px; letter-spacing: 3px;
        padding: 8px 18px; border-radius: 10px;
        border-width: 4px; border-style: solid;
        pointer-events: none; z-index: 20;
      }
      .td-stamp-like {
        left: 20px; transform: rotate(-14deg);
        color: #00e676; border-color: #00e676;
        background: rgba(0,230,118,0.08);
        text-shadow: 0 0 20px rgba(0,230,118,0.6);
      }
      .td-stamp-skip {
        right: 20px; transform: rotate(14deg);
        color: #ff5252; border-color: #ff5252;
        background: rgba(255,82,82,0.08);
        text-shadow: 0 0 20px rgba(255,82,82,0.6);
      }

      /* ── ACTION BUTTONS ──────────────────────────────── */
      .td-actions {
        display: flex; justify-content: center; align-items: center;
        gap: 16px; padding: 16px 0 20px;
        background: #000;
        flex-shrink: 0;
      }

      .td-btn {
        border: none; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; font-family: var(--font-body);
        transition: transform 0.18s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.18s;
        flex-shrink: 0;
      }
      .td-btn:disabled { opacity: 0.25; cursor: default; transform: none !important; }
      .td-btn:not(:disabled):active  { transform: scale(0.82) !important; }
      .td-btn:not(:disabled):hover   { transform: scale(1.12); }

      /* Sizes */
      .td-btn-sm { width: 48px; height: 48px; font-size: 18px; }
      .td-btn-md { width: 60px; height: 60px; font-size: 24px; }
      .td-btn-lg { width: 68px; height: 68px; font-size: 28px; }

      /* Colors */
      .td-btn-undo  {
        background: rgba(255,180,0,0.08);
        border: 2px solid rgba(255,180,0,0.3);
        color: #ffb400;
        box-shadow: 0 0 0 3px rgba(255,180,0,0.06);
      }
      .td-btn-skip  {
        background: rgba(255,70,70,0.1);
        border: 2px solid rgba(255,70,70,0.4);
        color: #ff5252;
        box-shadow: 0 0 0 4px rgba(255,70,70,0.06);
      }
      .td-btn-skip:not(:disabled):hover {
        box-shadow: 0 0 28px rgba(255,70,70,0.4);
      }
      .td-btn-star  {
        background: rgba(0,180,255,0.08);
        border: 2px solid rgba(0,180,255,0.3);
        color: #00b4ff;
        box-shadow: 0 0 0 3px rgba(0,180,255,0.06);
      }
      .td-btn-like  {
        background: rgba(0,200,83,0.12);
        border: 2px solid rgba(0,200,83,0.5);
        color: #00e676;
        box-shadow: 0 0 0 5px rgba(0,200,83,0.07), 0 0 28px rgba(0,200,83,0.2);
      }
      .td-btn-like:not(:disabled):hover {
        box-shadow: 0 0 0 5px rgba(0,200,83,0.1), 0 0 40px rgba(0,200,83,0.45);
      }
      .td-btn-boost {
        background: rgba(160,0,255,0.1);
        border: 2px solid rgba(160,0,255,0.3);
        color: #bf40ff;
        box-shadow: 0 0 0 3px rgba(160,0,255,0.06);
      }

      /* ── STATE CARDS ─────────────────────────────────── */
      .td-state-card {
        background: rgba(255,255,255,0.04);
        border: 1px solid rgba(255,255,255,0.08);
        border-radius: 20px; padding: 48px 28px;
        text-align: center; width: calc(100% - 48px); max-width: 340px;
      }
      .td-state-card h3 { font-size: 22px; font-weight: 700; margin-bottom: 8px; color: #fff; }
      .td-state-card p  { font-size: 14px; color: rgba(255,255,255,0.5); line-height: 1.6; }

      /* Loading rings */
      .td-loader-rings { position: relative; width: 80px; height: 80px; margin: 0 auto 20px; }
      .td-lr {
        position: absolute; border-radius: 50%;
        border: 2px solid rgba(0,200,83,0.3);
        animation: lrPulse 2s ease-in-out infinite;
        animation-delay: calc(var(--i) * 0.38s);
        width: calc(var(--i) * 26px); height: calc(var(--i) * 26px);
        top: 50%; left: 50%; transform: translate(-50%,-50%);
      }
      @keyframes lrPulse {
        0%,100% { transform:translate(-50%,-50%) scale(0.88); opacity:0.35 }
        50%      { transform:translate(-50%,-50%) scale(1.1);  opacity:0.8  }
      }

      /* ── MATCH OVERLAY ───────────────────────────────── */
      .td-match-overlay {
        position: fixed; inset: 0; z-index: 1000;
        background: rgba(0,0,0,0.9); backdrop-filter: blur(12px);
        display: flex; align-items: center; justify-content: center; padding: 24px;
        animation: fadeIn 0.3s ease;
      }
      @keyframes fadeIn { from{opacity:0} to{opacity:1} }

      .td-match-card {
        position: relative; overflow: hidden;
        background: linear-gradient(160deg, #0d1a0d 0%, #001a0d 100%);
        border: 1px solid rgba(0,200,83,0.3);
        border-radius: 28px; padding: 48px 28px 36px;
        text-align: center; width: 100%; max-width: 360px;
        animation: matchPop 0.5s cubic-bezier(0.34,1.56,0.64,1);
        box-shadow: 0 0 80px rgba(0,200,83,0.2), 0 24px 60px rgba(0,0,0,0.8);
      }
      @keyframes matchPop { from{transform:scale(0.5);opacity:0} to{transform:scale(1);opacity:1} }

      .td-match-glow {
        position: absolute; top: -60px; left: 50%; transform: translateX(-50%);
        width: 240px; height: 240px;
        background: radial-gradient(circle, rgba(0,200,83,0.25) 0%, transparent 70%);
        pointer-events: none;
      }

      .td-match-icon {
        font-size: 72px; margin-bottom: 12px;
        animation: matchBounce 0.7s cubic-bezier(0.34,1.56,0.64,1) 0.15s both;
      }
      @keyframes matchBounce { from{transform:scale(0) rotate(-20deg);opacity:0} to{transform:scale(1) rotate(0deg);opacity:1} }

      .td-match-badge {
        display: inline-block;
        background: linear-gradient(135deg, var(--verde), var(--ouro));
        color: #000; font-family: var(--font-display);
        font-size: 13px; letter-spacing: 3px;
        padding: 5px 20px; border-radius: 99px; margin-bottom: 20px;
      }

      .td-match-title {
        font-family: var(--font-display); font-size: 28px;
        color: #fff; letter-spacing: 1px; line-height: 1.3; margin-bottom: 10px;
      }
      .td-match-title span { color: var(--verde); }

      .td-match-sub {
        font-size: 14px; color: rgba(255,255,255,0.5);
        line-height: 1.6; margin-bottom: 28px;
      }

      .td-match-chat {
        width: 100%; background: var(--verde); color: #000;
        border: none; border-radius: 14px; padding: 16px;
        font-size: 16px; font-weight: 700; cursor: pointer;
        font-family: var(--font-body); margin-bottom: 12px;
        box-shadow: 0 0 28px rgba(0,200,83,0.35);
        transition: transform 0.15s;
      }
      .td-match-chat:active { transform: scale(0.97); }

      .td-match-pass {
        background: none; border: none; color: rgba(255,255,255,0.35);
        font-size: 13px; cursor: pointer; font-family: var(--font-body); padding: 8px;
        transition: color 0.15s;
      }
      .td-match-pass:hover { color: rgba(255,255,255,0.6); }

      /* ── UTILS ───────────────────────────────────────── */
      .td-spin {
        display: inline-block; width: 14px; height: 14px;
        border: 2px solid rgba(255,255,255,0.2); border-top-color: #fff;
        border-radius: 50%; animation: spin 0.8s linear infinite; vertical-align: middle;
      }
      @keyframes spin { to { transform: rotate(360deg); } }

      /* ── BOOST PREMIUM STYLES ────────────────────────── */
      @keyframes boostPulse {
        0% { box-shadow: 0 0 0 0 rgba(160,0,255,0.7); }
        70% { box-shadow: 0 0 0 15px rgba(160,0,255,0); }
        100% { box-shadow: 0 0 0 0 rgba(160,0,255,0); }
      }
      .boost-pulse {
        animation: boostPulse 1.5s infinite !important;
        border-color: #bf40ff !important;
        color: #fff !important;
        background: rgba(160,0,255,0.4) !important;
      }
      .stage-boosted::after {
        content: '';
        position: absolute;
        inset: 0;
        border: 2px solid rgba(160,0,255,0.3);
        border-radius: 20px;
        pointer-events: none;
        animation: stageBoostPulse 2s infinite;
        z-index: 100;
      }
      @keyframes stageBoostPulse {
        0%, 100% { opacity: 0.3; box-shadow: inset 0 0 15px rgba(160,0,255,0.3); }
        50% { opacity: 0.8; box-shadow: inset 0 0 25px rgba(160,0,255,0.6); }
      }
    `}</style>
  )
}
