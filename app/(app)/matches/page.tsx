import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { getMockUserStickers, MOCK_CONFIGS } from '@/lib/supabase/mockDb'
import { generateStaticStickers } from '@/lib/supabase/staticStickers'
import { ZapIcon, LightbulbIcon, MapPinIcon } from '@/components/ui/Icons'

export const metadata: Metadata = {
  title: 'Matches — StickTrack',
  description: 'Pessoas com quem você pode trocar figurinhas da Copa 2026.',
}

export default async function MatchesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: rawMatches } = await (supabase as any)
    .from('matches')
    .select(`
      id, score, a_gives_b, b_gives_a, status, last_calculated,
      user_a_id, user_b_id,
      profile_a:profiles!matches_user_a_id_fkey(id, username, display_name, avatar_url, city, neighborhood),
      profile_b:profiles!matches_user_b_id_fkey(id, username, display_name, avatar_url, city, neighborhood)
    `)
    .or(`user_a_id.eq.${user.id},user_b_id.eq.${user.id}`)
    .gt('score', 0)
    .order('score', { ascending: false })
    .limit(50)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let matches = ((rawMatches ?? []) as any[]).map((m) => {
    const isA = m.user_a_id === user.id
    return {
      id: m.id,
      score: m.score,
      i_give: isA ? m.a_gives_b : m.b_gives_a,
      i_receive: isA ? m.b_gives_a : m.a_gives_b,
      status: m.status,
      other: isA ? m.profile_b : m.profile_a,
    }
  })

  // Fallback de simulação local: se não houver matches no banco de dados
  if (matches.length === 0) {
    const cookieStore = await cookies()
    const likesCookie = cookieStore.get('sticktrack_likes')?.value ?? ''
    const likedIds = likesCookie.split(',').filter(Boolean)

    if (likedIds.length > 0) {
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

      likedIds.forEach((id, idx) => {
        const m = MOCK_CONFIGS.find(cfg => cfg.id === id)
        if (m) {
          let stickersIGive: string[] = []
          let stickersIReceive: string[] = []

          if (hasMarkings) {
            stickersIGive = m.recvArr.filter(code => userDuplicates.includes(code))
            stickersIReceive = m.giveArr.filter(code => userNeeds.includes(code))

            // Se as listas ficarem vazias mas o usuário tiver marcações, injetamos dinamicamente
            if (stickersIGive.length === 0 && userDuplicates.length > 0) {
              const sliceStart = idx % userDuplicates.length
              stickersIGive = [userDuplicates[sliceStart]]
            }
            if (stickersIReceive.length === 0 && userNeeds.length > 0) {
              const sliceStart = idx % userNeeds.length
              stickersIReceive = [userNeeds[sliceStart]]
            }
          } else {
            stickersIGive = m.recvArr
            stickersIReceive = m.giveArr
          }

          matches.push({
            id: `match-${m.id}`,
            score: stickersIGive.length + stickersIReceive.length,
            i_give: stickersIGive.length,
            i_receive: stickersIReceive.length,
            status: 'active',
            other: {
              id: m.id,
              username: m.name.toLowerCase().replace(/\s+/g, ''),
              display_name: m.name,
              avatar_url: m.avatar,
              city: 'Rio de Janeiro',
              neighborhood: m.neighborhood,
            }
          })
        }
      })

      // Ordenar por score descendente
      matches.sort((a, b) => b.score - a.score)
    }
  }

  return (
    <div className="matches-root">

      <header className="matches-header">
        <div>
          <h1 className="matches-title">Matches</h1>
          <p className="matches-subtitle">
            {matches.length > 0
              ? `${matches.length} pessoa${matches.length > 1 ? 's' : ''} para trocar`
              : 'Marque seu álbum para ver matches'}
          </p>
        </div>
        {matches.length > 0 && (
          <span className="badge badge-verde">{matches.length} ativos</span>
        )}
      </header>

      {matches.length === 0 ? (
        <div className="matches-empty">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16, color: 'var(--ouro)' }}>
            <ZapIcon size={48} />
          </div>
          <h2>Nenhum match ainda</h2>
          <p>
            Marque figurinhas como <strong>Tenho</strong> ou <strong>Repetida</strong> no álbum
            para que o sistema encontre quem quer trocar com você.
          </p>
          <Link href="/album" className="btn btn-primary" id="go-to-album-btn">
            Ir para o Álbum
          </Link>
        </div>
      ) : (
        <div className="matches-list">

          {/* Dica */}
          <div className="matches-tip" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <LightbulbIcon size={16} style={{ color: 'var(--ouro)' }} />
            <span>Toque em um match para iniciar uma conversa</span>
          </div>

          {matches.map((match) => {
            const initials = (match.other?.display_name ?? '?')
              .split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()

            return (
              <Link
                key={match.id}
                href={`/chat?with=${match.other?.id}`}
                id={`match-${match.id}`}
                className="match-card"
              >
                {/* Avatar */}
                <div className="avatar avatar-md match-avatar">
                  {match.other?.avatar_url ? (
                    // eslint-disable-next-line @next/next-eslint/no-img-element
                    <img src={match.other.avatar_url} alt={match.other.display_name} />
                  ) : (
                    <span>{initials}</span>
                  )}
                  {/* Score badge */}
                  <span className="match-score-badge">{match.score}</span>
                </div>

                {/* Info */}
                <div className="match-info">
                  <div className="match-name">
                    {match.other?.display_name ?? match.other?.username ?? 'Usuário'}
                  </div>
                  {(match.other?.city || match.other?.neighborhood) && (
                    <div className="match-location" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <MapPinIcon size={14} style={{ color: 'var(--muted)' }} />
                      <span>{[match.other.neighborhood, match.other.city].filter(Boolean).join(', ')}</span>
                    </div>
                  )}
                  <div className="match-pills">
                    <span className="match-pill match-pill-verde">
                      ↑ Dou {match.i_give}
                    </span>
                    <span className="match-pill match-pill-vermelho">
                      ↓ Recebo {match.i_receive}
                    </span>
                  </div>
                </div>

                {/* Seta */}
                <span className="match-arrow">›</span>
              </Link>
            )
          })}
        </div>
      )}

      <style>{`
        .matches-root {
          padding: 0 0 20px;
        }

        .matches-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 20px 16px;
        }

        .matches-title {
          font-family: var(--font-display);
          font-size: 26px;
          letter-spacing: 1px;
          line-height: 1;
        }

        .matches-subtitle {
          font-size: 12px;
          color: var(--muted);
          margin-top: 3px;
        }

        /* EMPTY */
        .matches-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 60px 32px;
          gap: 12px;
        }

        .matches-empty-icon {
          font-size: 48px;
          margin-bottom: 8px;
        }

        .matches-empty h2 {
          font-size: 20px;
          font-weight: 700;
        }

        .matches-empty p {
          font-size: 14px;
          color: var(--texto-2);
          line-height: 1.6;
          max-width: 280px;
        }

        /* LIST */
        .matches-list {
          padding: 0 16px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .matches-tip {
          font-size: 11px;
          color: var(--muted);
          text-align: center;
          padding: 4px 0 8px;
        }

        /* CARD */
        .match-card {
          display: flex;
          align-items: center;
          gap: 14px;
          background: var(--card);
          border: 1px solid var(--borda);
          border-radius: var(--r-lg);
          padding: 14px;
          text-decoration: none;
          color: inherit;
          transition: all 0.15s;
          position: relative;
        }

        .match-card:active {
          opacity: 0.8;
          transform: scale(0.99);
        }

        .match-avatar {
          position: relative;
          flex-shrink: 0;
        }

        .match-score-badge {
          position: absolute;
          bottom: -4px;
          right: -4px;
          background: var(--verde);
          color: #000;
          font-size: 9px;
          font-weight: 800;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid var(--fundo);
        }

        .match-info {
          flex: 1;
          min-width: 0;
        }

        .match-name {
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 3px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .match-location {
          font-size: 11px;
          color: var(--muted);
          margin-bottom: 6px;
        }

        .match-pills {
          display: flex;
          gap: 6px;
        }

        .match-pill {
          font-size: 10px;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: var(--r-full);
        }

        .match-pill-verde   { background: rgba(0,200,83,0.12); color: var(--verde); }
        .match-pill-vermelho{ background: rgba(229,57,53,0.1); color: var(--vermelho); }

        .match-arrow {
          font-size: 20px;
          color: var(--muted);
          flex-shrink: 0;
        }
      `}</style>
    </div>
  )
}
