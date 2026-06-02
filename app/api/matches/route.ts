import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// GET /api/matches — busca matches do usuário logado
export async function GET() {
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const { data: matches, error } = await supabase
    .from('matches')
    .select(`
      id,
      score,
      a_gives_b,
      b_gives_a,
      status,
      last_calculated,
      user_a_id,
      user_b_id,
      profile_a:profiles!matches_user_a_id_fkey(
        id, username, display_name, avatar_url, city, neighborhood
      ),
      profile_b:profiles!matches_user_b_id_fkey(
        id, username, display_name, avatar_url, city, neighborhood
      )
    `)
    .or(`user_a_id.eq.${user.id},user_b_id.eq.${user.id}`)
    .gt('score', 0)
    .order('score', { ascending: false })
    .limit(50)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Normaliza: "other_user" é sempre quem não é o usuário logado
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const normalized = ((matches ?? []) as any[]).map((match) => {
    const isUserA = match.user_a_id === user.id
    return {
      id: match.id,
      score: match.score,
      i_give: isUserA ? match.a_gives_b : match.b_gives_a,
      i_receive: isUserA ? match.b_gives_a : match.a_gives_b,
      status: match.status,
      last_calculated: match.last_calculated,
      other_user: isUserA ? match.profile_b : match.profile_a,
    }
  })

  return NextResponse.json({ data: normalized })
}
