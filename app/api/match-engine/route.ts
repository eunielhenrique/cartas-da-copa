import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// POST /api/match-engine — dispara recálculo de matches
export async function POST(request: Request) {
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))
  const userId = body.userId || user.id

  // Chama a função SQL de recálculo (cast necessário até geração de tipos)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).rpc('calculate_matches_for_user', {
    target_user_id: userId,
  })

  if (error) {
    console.error('[MatchEngine] Erro no recálculo:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true, message: 'Matches recalculados' })
}
