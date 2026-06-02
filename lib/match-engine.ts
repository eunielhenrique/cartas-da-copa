import { createClient } from '@/lib/supabase/server'
import type { MatchWithProfile } from '@/types/database'

/**
 * Calcula matches para um usuário específico.
 * Retorna lista de matches ordenados por score decrescente.
 */
export async function calculateMatches(userId: string): Promise<MatchWithProfile[]> {
  const supabase = await createClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: matches, error } = await (supabase as any)
    .from('matches')
    .select(`
      *,
      profile_a:profiles!matches_user_a_id_fkey(
        id, username, display_name, avatar_url, city, neighborhood
      ),
      profile_b:profiles!matches_user_b_id_fkey(
        id, username, display_name, avatar_url, city, neighborhood
      )
    `)
    .or(`user_a_id.eq.${userId},user_b_id.eq.${userId}`)
    .gt('score', 0)
    .order('score', { ascending: false })
    .limit(50)

  if (error) throw new Error(`Erro ao buscar matches: ${error.message}`)

  // Normaliza para que "other_user" seja sempre o outro usuário
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return ((matches ?? []) as any[]).map((match) => {
    const isUserA = match.user_a_id === userId
    const other_user = isUserA ? match.profile_b : match.profile_a
    return {
      ...match,
      other_user,
    }
  }) as MatchWithProfile[]
}

/**
 * Recalcula matches para um usuário após mudança no álbum.
 * Falha silenciosa — matches serão atualizados no próximo recálculo.
 */
export async function triggerMatchRecalculation(userId: string): Promise<void> {
  try {
    await fetch('/api/match-engine', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    })
  } catch {
    console.warn('[MatchEngine] Recálculo falhou silenciosamente')
  }
}
