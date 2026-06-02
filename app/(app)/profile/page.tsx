import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { MapPinIcon, SettingsIcon, BookIcon, ZapIcon } from '@/components/ui/Icons'

export const metadata: Metadata = {
  title: 'Perfil — StickTrack',
}

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: profile } = await (supabase as any)
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: statsData } = await (supabase as any)
    .from('user_stickers')
    .select('status')
    .eq('user_id', user.id)

  const stats = {
    tenho:     (statsData ?? []).filter((s: { status: string }) => s.status === 'have').length,
    repetidas: (statsData ?? []).filter((s: { status: string }) => s.status === 'duplicate').length,
    faltam:    (statsData ?? []).filter((s: { status: string }) => s.status === 'need').length,
  }

  const initials = (profile?.display_name ?? user.email ?? '?')
    .split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()

  async function signOut() {
    'use server'
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <div className="profile-root">
      {/* HEADER */}
      <header className="profile-header">
        <h1 className="profile-page-title">Perfil</h1>
      </header>

      {/* CARD DO USUÁRIO */}
      <div className="profile-card">
        <div className="avatar avatar-xl profile-avatar">
          {profile?.avatar_url
            ? <img src={profile.avatar_url} alt={profile?.display_name} />
            : <span>{initials}</span>
          }
        </div>

        <div className="profile-name">{profile?.display_name ?? 'Usuário'}</div>
        <div className="profile-username">@{profile?.username}</div>

        {(profile?.city || profile?.neighborhood) && (
          <div className="profile-location" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
            <MapPinIcon size={14} />
            <span>{[profile?.neighborhood, profile?.city].filter(Boolean).join(', ')}</span>
          </div>
        )}

        {profile?.bio && (
          <div className="profile-bio">{profile.bio}</div>
        )}
      </div>

      {/* STATS */}
      <div className="profile-stats">
        <div className="profile-stat">
          <span className="profile-stat-num" style={{ color: 'var(--verde)' }}>{stats.tenho}</span>
          <span className="profile-stat-label">Tenho</span>
        </div>
        <div className="profile-stat-div" />
        <div className="profile-stat">
          <span className="profile-stat-num" style={{ color: 'var(--ouro)' }}>{stats.repetidas}</span>
          <span className="profile-stat-label">Repetidas</span>
        </div>
        <div className="profile-stat-div" />
        <div className="profile-stat">
          <span className="profile-stat-num" style={{ color: 'var(--vermelho)' }}>{stats.faltam}</span>
          <span className="profile-stat-label">Faltam</span>
        </div>
      </div>

      {/* MENU */}
      <div className="profile-menu">
        <Link href="/settings" className="profile-menu-item" id="go-to-settings">
          <span className="profile-menu-icon"><SettingsIcon size={18} /></span>
          <span>Configurações do Perfil</span>
          <span className="profile-menu-arrow">›</span>
        </Link>

        <Link href="/album" className="profile-menu-item" id="go-to-album">
          <span className="profile-menu-icon"><BookIcon size={18} /></span>
          <span>Meu Álbum</span>
          <span className="profile-menu-arrow">›</span>
        </Link>

        <Link href="/matches" className="profile-menu-item" id="go-to-matches">
          <span className="profile-menu-icon"><ZapIcon size={18} /></span>
          <span>Meus Matches</span>
          <span className="profile-menu-arrow">›</span>
        </Link>
      </div>

      {/* LOGOUT */}
      <div className="profile-footer">
        <form action={signOut}>
          <button type="submit" className="btn btn-ghost profile-logout" id="logout-btn">
            Sair da conta
          </button>
        </form>
        <p className="profile-email">{user.email}</p>
      </div>

      <style>{`
        .profile-root { padding: 0 0 20px; }

        .profile-header {
          padding: 20px 20px 0;
        }

        .profile-page-title {
          font-family: var(--font-display);
          font-size: 26px;
          letter-spacing: 1px;
        }

        /* CARD */
        .profile-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 24px 20px 20px;
          text-align: center;
        }

        .profile-avatar { margin-bottom: 12px; }

        .profile-name {
          font-size: 20px;
          font-weight: 700;
          margin-bottom: 3px;
        }

        .profile-username {
          font-size: 13px;
          color: var(--muted);
          margin-bottom: 8px;
        }

        .profile-location {
          font-size: 12px;
          color: var(--texto-2);
          margin-bottom: 8px;
        }

        .profile-bio {
          font-size: 13px;
          color: var(--texto-2);
          line-height: 1.5;
          max-width: 280px;
        }

        /* STATS */
        .profile-stats {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 24px;
          margin: 0 20px 20px;
          background: var(--card);
          border: 1px solid var(--borda);
          border-radius: var(--r-lg);
          padding: 16px;
        }

        .profile-stat { text-align: center; }
        .profile-stat-num {
          display: block;
          font-family: var(--font-display);
          font-size: 26px;
          line-height: 1;
        }
        .profile-stat-label {
          font-size: 10px;
          color: var(--muted);
          margin-top: 3px;
        }
        .profile-stat-div {
          width: 1px;
          height: 36px;
          background: var(--borda);
        }

        /* MENU */
        .profile-menu {
          margin: 0 16px 20px;
          background: var(--card);
          border: 1px solid var(--borda);
          border-radius: var(--r-lg);
          overflow: hidden;
        }

        .profile-menu-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          color: var(--texto);
          text-decoration: none;
          font-size: 14px;
          border-bottom: 1px solid var(--borda);
          transition: background 0.15s;
        }

        .profile-menu-item:last-child { border-bottom: none; }
        .profile-menu-item:active { background: var(--card-2); }

        .profile-menu-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--texto-2);
        }
        .profile-menu-arrow { margin-left: auto; color: var(--muted); font-size: 18px; }

        /* FOOTER */
        .profile-footer {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 0 20px;
        }

        .profile-logout {
          color: var(--vermelho) !important;
          font-size: 14px;
        }

        .profile-email {
          font-size: 11px;
          color: var(--muted);
        }
      `}</style>
    </div>
  )
}
