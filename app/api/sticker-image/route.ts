import { NextRequest, NextResponse } from 'next/server'
import { stickersByCodeMap } from '@/lib/supabase/staticStickers'

interface CountryTheme {
  primary: string;
  secondary: string;
  accent: string;
  flagEmoji: string;
  name: string;
}

const THEMES: Record<string, CountryTheme> = {
  bra: { primary: '#009739', secondary: '#FFD700', accent: '#002776', flagEmoji: '🇧🇷', name: 'Brasil' },
  arg: { primary: '#75AADB', secondary: '#FFFFFF', accent: '#FCBF49', flagEmoji: '🇦🇷', name: 'Argentina' },
  fra: { primary: '#002395', secondary: '#FFFFFF', accent: '#ED2939', flagEmoji: '🇫🇷', name: 'França' },
  ger: { primary: '#111111', secondary: '#DD0000', accent: '#FFCC00', flagEmoji: '🇩🇪', name: 'Alemanha' },
  esp: { primary: '#C60B1E', secondary: '#FFC400', accent: '#F1BF00', flagEmoji: '🇪🇸', name: 'Espanha' },
  por: { primary: '#046A38', secondary: '#DA291C', accent: '#FFD700', flagEmoji: '🇵🇹', name: 'Portugal' },
  mex: { primary: '#006847', secondary: '#FFFFFF', accent: '#CE1126', flagEmoji: '🇲🇽', name: 'México' },
  kor: { primary: '#114B95', secondary: '#FFFFFF', accent: '#CD113B', flagEmoji: '🇰🇷', name: 'Coreia do Sul' },
  can: { primary: '#FF0000', secondary: '#FFFFFF', accent: '#C8102E', flagEmoji: '🇨🇦', name: 'Canadá' },
  ita: { primary: '#008C45', secondary: '#FFFFFF', accent: '#CD212A', flagEmoji: '🇮🇹', name: 'Itália' },
  usa: { primary: '#002868', secondary: '#FFFFFF', accent: '#BF0A30', flagEmoji: '🇺🇸', name: 'Estados Unidos' }
};

const DEFAULT_THEME: CountryTheme = {
  primary: '#1f2937',
  secondary: '#f3f4f6',
  accent: '#3b82f6',
  flagEmoji: '🌍',
  name: 'Seleção'
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')

  if (!code) {
    return new NextResponse('Code parameter is required', { status: 400 })
  }

  const cleanCode = code.toLowerCase().replace(/\s+/g, '')

  // Parse code (e.g. bra21)
  const match = cleanCode.match(/^([a-z]{3})(\d+)$/)
  if (match) {
    const country = match[1]
    const number = parseInt(match[2], 10)

    if (country !== 'fwc' && number > 20) {
      const theme = THEMES[country] || DEFAULT_THEME
      const formattedCode = `${country.toUpperCase()} ${number}`
      const stickerInfo = stickersByCodeMap.get(formattedCode)
      const playerName = stickerInfo ? stickerInfo.player_name : `Jogador ${country.toUpperCase()} ${number - 2}`
      
      const isLegend = number >= 31 && number <= 32
      const isHorizontal = number === 29 || number === 30

      let svg = ''

      if (isHorizontal) {
        svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="300" viewBox="0 0 420 300">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${theme.primary}" />
      <stop offset="100%" stop-color="${theme.accent}" />
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFE000" />
      <stop offset="50%" stop-color="#F5AF19" />
      <stop offset="100%" stop-color="#E65C00" />
    </linearGradient>
    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 20 M 0 0 L 20 20" fill="none" stroke="white" stroke-opacity="0.07" stroke-width="1" />
    </pattern>
  </defs>

  <rect width="420" height="300" rx="20" fill="url(#bgGrad)" />
  <rect width="420" height="300" rx="20" fill="url(#grid)" />

  <rect x="6" y="6" width="408" height="288" rx="14" fill="none" stroke="url(#goldGrad)" stroke-width="6" filter="drop-shadow(0px 0px 8px rgba(245,175,25,0.6))" />
  <rect x="14" y="14" width="392" height="272" rx="8" fill="none" stroke="white" stroke-opacity="0.15" stroke-width="1" />

  <g transform="translate(24, 25)">
    <rect width="40" height="40" rx="10" fill="white" fill-opacity="0.15" />
    <text x="20" y="27" font-size="22" text-anchor="middle" font-family="system-ui, sans-serif">${theme.flagEmoji}</text>
    <text x="52" y="18" font-size="14" font-weight="bold" fill="white" font-family="system-ui, sans-serif" letter-spacing="1">${theme.name.toUpperCase()}</text>
    <text x="52" y="32" font-size="10" fill="white" fill-opacity="0.7" font-family="system-ui, sans-serif" letter-spacing="0.5">EXTRA AÇÃO</text>
  </g>

  <g transform="translate(346, 25)">
    <rect width="50" height="40" rx="10" fill="url(#goldGrad)" />
    <text x="25" y="25" font-size="16" font-weight="900" fill="#111" text-anchor="middle" font-family="system-ui, sans-serif">${number}</text>
  </g>

  <g transform="translate(210, 150)">
    <circle r="60" fill="#FFD700" fill-opacity="0.08" />
    <path d="M -80,20 L 80,-20" stroke="white" stroke-opacity="0.1" stroke-width="4" stroke-dasharray="10 15" />
    <path d="M -60,40 L 100,0" stroke="white" stroke-opacity="0.05" stroke-width="3" stroke-dasharray="5 10" />
    <path d="M -15,10 L -30,-5 L -10,-25 L 10,-20 L 25,-5 L 10,25 Z" fill="white" fill-opacity="0.2" />
    <circle cx="-5" cy="-32" r="8" fill="white" fill-opacity="0.25" />
  </g>

  <g transform="translate(24, 235)">
    <text x="0" y="0" font-size="12" font-weight="800" fill="#FFD700" fill-opacity="0.8" font-family="system-ui, sans-serif" letter-spacing="1.5">${country.toUpperCase()} ${number}</text>
    <text x="0" y="24" font-size="20" font-weight="900" fill="white" font-family="system-ui, sans-serif">${playerName}</text>
  </g>
</svg>`
      } else {
        svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${theme.primary}" />
      <stop offset="100%" stop-color="${theme.accent}" />
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFE000" />
      <stop offset="50%" stop-color="#F5AF19" />
      <stop offset="100%" stop-color="#E65C00" />
    </linearGradient>
    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 20 M 0 0 L 20 20" fill="none" stroke="white" stroke-opacity="0.07" stroke-width="1" />
    </pattern>
  </defs>

  <rect width="300" height="420" rx="20" fill="url(#bgGrad)" />
  <rect width="300" height="420" rx="20" fill="url(#grid)" />

  ${isLegend ? `
  <rect x="6" y="6" width="288" height="408" rx="14" fill="none" stroke="url(#goldGrad)" stroke-width="6" filter="drop-shadow(0px 0px 8px rgba(245,175,25,0.6))" />
  <rect x="14" y="14" width="272" height="392" rx="8" fill="none" stroke="white" stroke-opacity="0.15" stroke-width="1" />
  ` : `
  <rect x="8" y="8" width="284" height="404" rx="12" fill="none" stroke="white" stroke-opacity="0.25" stroke-width="2" />
  `}

  <g transform="translate(20, 25)">
    <rect width="40" height="40" rx="10" fill="white" fill-opacity="0.15" />
    <text x="20" y="27" font-size="22" text-anchor="middle" font-family="system-ui, sans-serif">${theme.flagEmoji}</text>
    <text x="52" y="18" font-size="14" font-weight="bold" fill="white" font-family="system-ui, sans-serif" letter-spacing="1">${theme.name.toUpperCase()}</text>
    <text x="52" y="32" font-size="10" fill="white" fill-opacity="0.7" font-family="system-ui, sans-serif" letter-spacing="0.5">${isLegend ? 'EXTRA LENDA' : 'CONVOCAÇÃO OFICIAL'}</text>
  </g>

  <g transform="translate(230, 25)">
    <rect width="50" height="40" rx="10" fill="${isLegend ? 'url(#goldGrad)' : 'white'}" fill-opacity="${isLegend ? '1' : '0.15'}" />
    <text x="25" y="25" font-size="16" font-weight="900" fill="${isLegend ? '#111' : 'white'}" text-anchor="middle" font-family="system-ui, sans-serif">${number}</text>
  </g>

  <g transform="translate(150, 210)">
    <circle r="70" fill="${isLegend ? '#FFD700' : 'white'}" fill-opacity="0.08" />
    <circle r="50" fill="${isLegend ? '#FFD700' : 'white'}" fill-opacity="0.05" />
    <circle r="90" fill="none" stroke="white" stroke-opacity="0.04" stroke-width="2" />
    ${isLegend ? `
      <path d="M -25,15 L -35,-15 L -10,-5 L 0,-25 L 10,-5 L 35,-15 L 25,15 Z" fill="url(#goldGrad)" opacity="0.9" />
      <circle cx="0" cy="-25" r="3" fill="#FFF" />
      <circle cx="-35" cy="-15" r="2.5" fill="#FFF" />
      <circle cx="35" cy="-15" r="2.5" fill="#FFF" />
    ` : `
      <path d="M -20,25 L -20,10 L -30,-5 L -15,-20 L 15,-20 L 30,-5 L 20,10 L 20,25 Z" fill="white" fill-opacity="0.2" />
      <circle cx="0" cy="-30" r="8" fill="white" fill-opacity="0.25" />
    `}
  </g>

  <g transform="translate(20, 360)">
    <text x="0" y="0" font-size="12" font-weight="800" fill="${isLegend ? '#FFD700' : 'white'}" fill-opacity="0.8" font-family="system-ui, sans-serif" letter-spacing="1.5">${country.toUpperCase()} ${number}</text>
    <text x="0" y="24" font-size="20" font-weight="900" fill="white" font-family="system-ui, sans-serif">${playerName}</text>
  </g>
</svg>`
      }

      return new NextResponse(svg, {
        headers: {
          'Content-Type': 'image/svg+xml',
          'Cache-Control': 'public, max-age=31536000, immutable'
        }
      })
    }
  }

  // We use images.weserv.nl proxy server-side because it successfully bypasses laststicker's hotlinking protection
  const targetUrl = `https://images.weserv.nl/?url=https://www.laststicker.com/i/cards/12176/${cleanCode}.jpg`

  try {
    const res = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    })

    if (!res.ok) {
      console.warn(`[sticker-image] Failed to fetch image for ${cleanCode} from proxy: ${res.status}`)
      return new NextResponse(`Failed to fetch image: ${res.status}`, { status: res.status })
    }

    const contentType = res.headers.get('content-type') || 'image/jpeg'
    const buffer = await res.arrayBuffer()

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable'
      }
    })
  } catch (error: any) {
    console.error(`[sticker-image] Error proxying image for ${cleanCode}:`, error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}
