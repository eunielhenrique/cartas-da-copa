import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AlbumClient from '@/components/album/AlbumClient'
import type { Metadata } from 'next'
import { generateStaticStickers } from '@/lib/supabase/staticStickers'
import { getMockUserStickers } from '@/lib/supabase/mockDb'

export const metadata: Metadata = {
  title: 'Meu Álbum — StickTrack',
  description: 'Marque suas figurinhas da Copa 2026 e encontre quem tem o que você precisa.',
}

export default async function AlbumPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  let allStickers: any[] | null = null
  let userStickers: any[] | null = null
  let usingFallback = false

  try {
    // 1. Busca todas as figurinhas do catálogo
    const { data: dbStickers, error: stError } = await (supabase as any)
      .from('stickers')
      .select('*')

    // 2. Busca marcações de figurinhas do usuário
    const { data: dbUserStickers, error: usError } = await (supabase as any)
      .from('user_stickers')
      .select('sticker_id, status, quantity')
      .eq('user_id', user.id)

    if (stError || !dbStickers || dbStickers.length === 0) {
      usingFallback = true
    } else {
      allStickers = dbStickers
      userStickers = dbUserStickers
    }
  } catch (err) {
    console.warn('[album/page] Database fetch failed, using fallback:', err)
    usingFallback = true
  }

  // Se o banco de dados falhar ou estiver vazio, use o fallback estático e persistente localmente
  if (usingFallback) {
    console.log('[album/page] Rendering with local mock fallback storage.')
    allStickers = generateStaticStickers()
    userStickers = getMockUserStickers()
  }

  // Criar mapa de id da figurinha para status/quantidade do usuário
  const userStickersMap = new Map<number, { status: string; quantity: number }>()
  if (userStickers) {
    userStickers.forEach((us: any) => {
      userStickersMap.set(us.sticker_id, {
        status: us.status,
        quantity: us.quantity
      })
    })
  }

  // 3. Mesclar catálogo completo com marcações
  const initialData = (allStickers ?? []).map((s: any) => {
    const mark = userStickersMap.get(s.id)
    return {
      sticker_id: s.id,
      status: (mark?.status ?? 'unmarked') as any,
      quantity: mark?.quantity ?? 1,
      sticker: {
        id: s.id,
        code: s.code,
        country_code: s.country_code,
        country_name: s.country_name,
        flag_emoji: s.flag_emoji,
        number: s.number,
        sticker_type: s.sticker_type
      }
    }
  }).sort((a: any, b: any) => {
    // Ordenar primeiro por país, depois por número
    const cComp = a.sticker.country_code.localeCompare(b.sticker.country_code)
    if (cComp !== 0) return cComp
    return a.sticker.number - b.sticker.number
  })

  return <AlbumClient initialData={initialData} />
}

