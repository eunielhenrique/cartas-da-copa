import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateStaticStickers } from '@/lib/supabase/staticStickers'
import { getMockUserStickers, saveMockUserSticker } from '@/lib/supabase/mockDb'

// GET /api/stickers — lista figurinhas do usuário logado
export async function GET() {
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('user_stickers')
      .select('*, sticker:stickers(*)')
      .eq('user_id', user.id)
      .order('sticker_id')

    if (error) throw error

    return NextResponse.json({ data })
  } catch (err: any) {
    console.warn('[api/stickers GET] Database error, falling back to mockDb:', err.message)
    // Fallback: carregar do mockDb local
    const mockUserStickers = getMockUserStickers()
    const staticStickers = generateStaticStickers()
    const stickersMap = new Map(staticStickers.map(s => [s.id, s]))

    const data = mockUserStickers.map((us) => ({
      ...us,
      sticker: stickersMap.get(us.sticker_id)
    }))

    return NextResponse.json({ data })
  }
}

// POST /api/stickers — upsert status de uma figurinha
export async function POST(request: Request) {
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const body = await request.json()
  const { sticker_id, status, quantity = 1 } = body

  if (!sticker_id || !status) {
    return NextResponse.json({ error: 'sticker_id e status são obrigatórios' }, { status: 400 })
  }

  const validStatuses = ['have', 'duplicate', 'need', 'unmarked']
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: 'Status inválido' }, { status: 400 })
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('user_stickers')
      .upsert(
        { user_id: user.id, sticker_id, status, quantity },
        { onConflict: 'user_id,sticker_id' }
      )
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ data })
  } catch (err: any) {
    console.warn('[api/stickers POST] Database error, saving to mockDb:', err.message)
    // Fallback: salvar no mockDb local
    const updated = saveMockUserSticker(Number(sticker_id), status, quantity)
    return NextResponse.json({ data: updated })
  }
}

