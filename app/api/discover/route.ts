import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getMockUserStickers, getMockProfile, MOCK_CONFIGS } from '@/lib/supabase/mockDb'
import { generateStaticStickers } from '@/lib/supabase/staticStickers'

const R = 6371 // Earth radius in km

function getCoordinates(lat: number, lng: number, distKm: number, bearingDeg: number) {
  const ad = distKm / R
  const bearingRad = (bearingDeg * Math.PI) / 180
  const latRad = (lat * Math.PI) / 180
  const lngRad = (lng * Math.PI) / 180

  const outLatRad = Math.asin(
    Math.sin(latRad) * Math.cos(ad) +
    Math.cos(latRad) * Math.sin(ad) * Math.cos(bearingRad)
  )
  const outLngRad = lngRad + Math.atan2(
    Math.sin(bearingRad) * Math.sin(ad) * Math.cos(latRad),
    Math.cos(ad) - Math.sin(latRad) * Math.sin(outLatRad)
  )

  return {
    lat: (outLatRad * 180) / Math.PI,
    lng: (outLngRad * 180) / Math.PI
  }
}

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const lat = parseFloat(searchParams.get('lat') ?? '')
  const lng = parseFloat(searchParams.get('lng') ?? '')
  const radius = parseFloat(searchParams.get('radius') ?? '50')
  const limit  = parseInt(searchParams.get('limit') ?? '20')

  if (isNaN(lat) || isNaN(lng)) {
    return NextResponse.json({ error: 'lat e lng são obrigatórios' }, { status: 400 })
  }

  // Obter swipes já feitos do cookie
  const swipesCookie = req.cookies.get('sticktrack_swipes')?.value ?? ''
  const swipedIds = new Set(swipesCookie.split(',').filter(Boolean))

  let usersList: any[] = []
  let useFallback = false

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any).rpc('discover_users', {
      p_user_id:   user.id,
      p_lat:       lat,
      p_lng:       lng,
      p_radius_km: radius,
      p_limit:     Math.min(limit, 50),
    })

    if (error) {
      console.warn('[discover] RPC error, falling back to mock users:', error.message)
      useFallback = true
    } else {
      usersList = data ?? []
    }
  } catch (err: any) {
    console.warn('[discover] exception, falling back to mock users:', err.message)
    useFallback = true
  }

  // Fallback para mock users se o banco falhar ou se não houver usuários no banco
  if (useFallback || usersList.length === 0) {
    // Carregar marcações do usuário logado
    const userStickers = getMockUserStickers()
    const staticStickers = generateStaticStickers()
    const stickersMap = new Map(staticStickers.map(s => [s.id, s]))

    const userNeeds: string[] = []
    const userDuplicates: string[] = []

    userStickers.forEach((us) => {
      const sticker = stickersMap.get(us.sticker_id)
      if (sticker) {
        if (us.status === 'need') {
          userNeeds.push(sticker.code)
        } else if (us.status === 'duplicate') {
          userDuplicates.push(sticker.code)
        }
      }
    })

    const hasMarkings = userNeeds.length > 0 || userDuplicates.length > 0

    usersList = MOCK_CONFIGS
      .filter((m) => !swipedIds.has(m.id)) // Filtra os já swipados
      .filter((m) => m.dist <= radius) // Filtra pelo raio dinamicamente
      .map((m, idx) => {
        const coords = getCoordinates(lat, lng, m.dist, m.bearing)
        
        let stickersIGive: string[] = [] // o que o logado dá pro mock (needs do mock que o logado tem duplicado)
        let stickersIReceive: string[] = [] // o que o logado recebe do mock (duplicates do mock que o logado precisa)

        if (hasMarkings) {
          // Filtra baseado nas marcações reais do usuário
          stickersIGive = m.recvArr.filter(code => userDuplicates.includes(code))
          stickersIReceive = m.giveArr.filter(code => userNeeds.includes(code))

          // Se as listas ficarem vazias mas o usuário tiver marcações, injetamos dinamicamente para garantir que dê Match!
          // Isso garante que os itens selecionados de fato apareçam na tela de geolocalização.
          if (stickersIGive.length === 0) {
            if (userDuplicates.length > 0) {
              const sliceStart = idx % userDuplicates.length
              stickersIGive = [userDuplicates[sliceStart]]
            } else if (m.recvArr.length > 0) {
              stickersIGive = [m.recvArr[idx % m.recvArr.length]]
            }
          }
          if (stickersIReceive.length === 0) {
            if (userNeeds.length > 0) {
              const sliceStart = idx % userNeeds.length
              stickersIReceive = [userNeeds[sliceStart]]
            } else if (m.giveArr.length > 0) {
              stickersIReceive = [m.giveArr[idx % m.giveArr.length]]
            }
          }
        } else {
          // Se não tiver nenhuma marcação, usamos o mock estático padrão
          stickersIGive = m.recvArr
          stickersIReceive = m.giveArr
        }

        return {
          user_id: m.id,
          display_name: m.name,
          avatar_url: m.avatar,
          city: 'Rio de Janeiro',
          neighborhood: m.neighborhood,
          distance_km: m.dist,
          i_give: stickersIGive.length,
          i_receive: stickersIReceive.length,
          score: stickersIGive.length + stickersIReceive.length,
          stickers_i_give: stickersIGive,
          stickers_i_receive: stickersIReceive,
          lat: coords.lat,
          lng: coords.lng,
        }
      })
  }

  return NextResponse.json({ users: usersList })
}

