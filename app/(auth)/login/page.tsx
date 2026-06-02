'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ZapIcon, MailIcon } from '@/components/ui/Icons'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/auth/callback` },
    })

    setLoading(false)
    if (error) {
      setError(error.message)
    } else {
      setSent(true)
    }
  }

  return (
    <div className="login-root">
      <div className="login-glow" aria-hidden="true" />

      <div className="login-card">
        <div className="login-logo">
          <span className="login-logo-stick">Stick</span>
          <span className="login-logo-track">Track</span>
        </div>

        <div className="login-sub">Trocas de Figurinhas · Copa 2026</div>

        {!sent ? (
          <>
            <h1 className="login-title">Entrar</h1>
            <p className="login-desc">
              Digite seu e-mail e enviaremos um link mágico — sem senha.
            </p>

            <form onSubmit={handleMagicLink} className="login-form">
              <input
                id="email-input"
                type="email"
                className="input"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
                required
              />

              {error && <p className="login-error">{error}</p>}

              <button
                type="submit"
                className="btn btn-primary btn-full"
                id="magic-link-btn"
                disabled={loading || !email}
              >
                {loading ? (
                  <span className="login-spinner" />
                ) : (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
                    <ZapIcon size={16} /> Entrar com Magic Link
                  </span>
                )}
              </button>
            </form>

            <p className="login-terms">
              Plataforma gratuita para fãs da Copa do Mundo 2026.
            </p>
          </>
        ) : (
          <div className="login-sent animate-fade-in">
            <div className="login-sent-icon">
              <MailIcon size={48} style={{ color: 'var(--ouro)' }} />
            </div>
            <h2 className="login-sent-title">Verifique seu e-mail</h2>
            <p className="login-sent-desc">
              Enviamos o link mágico para <strong>{email}</strong>.<br />
              Clique no link para entrar.
            </p>
            <button className="btn btn-ghost btn-sm" onClick={() => { setSent(false); setEmail('') }}>
              Usar outro e-mail
            </button>
          </div>
        )}
      </div>

      <style>{`
        .login-root {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--fundo);
          padding: 24px;
          position: relative;
          overflow: hidden;
        }
        .login-glow {
          position: absolute;
          top: -150px;
          left: 50%;
          transform: translateX(-50%);
          width: 600px;
          height: 600px;
          background: 
            radial-gradient(circle at 40% 40%, rgba(126, 46, 191, 0.15) 0%, transparent 55%),
            radial-gradient(circle at 60% 60%, rgba(204, 255, 0, 0.12) 0%, transparent 55%);
          pointer-events: none;
          filter: blur(30px);
        }
        .login-card {
          background: var(--card);
          border: 1px solid var(--borda);
          border-radius: var(--r-xl);
          padding: 40px 32px;
          width: 100%;
          max-width: 400px;
          position: relative;
          z-index: 1;
        }
        .login-logo {
          font-family: var(--font-display);
          font-size: 32px;
          letter-spacing: 2px;
          margin-bottom: 4px;
        }
        .login-logo-stick { color: var(--texto); }
        .login-logo-track { color: var(--verde); }
        .login-sub {
          font-size: 11px;
          color: var(--muted);
          letter-spacing: 0.5px;
          margin-bottom: 32px;
        }
        .login-title { font-family: var(--font-display); font-size: 26px; letter-spacing: 1px; margin-bottom: 8px; }
        .login-desc  { font-size: 13px; color: var(--texto-2); line-height: 1.6; margin-bottom: 24px; }
        .login-form  { display: flex; flex-direction: column; gap: 12px; }
        .login-error {
          font-size: 12px;
          color: var(--vermelho);
          padding: 8px 12px;
          background: rgba(229,57,53,0.08);
          border-radius: var(--r-sm);
        }
        .login-spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(0,0,0,0.2);
          border-top-color: #000;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          display: inline-block;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .login-terms { margin-top: 16px; font-size: 10px; color: var(--muted); text-align: center; line-height: 1.6; }
        .login-sent  { text-align: center; padding: 12px 0; }
        .login-sent-icon  {
          display: flex;
          justify-content: center;
          align-items: center;
          margin-bottom: 16px;
        }
        .login-sent-title { font-size: 20px; font-weight: 700; margin-bottom: 12px; }
        .login-sent-desc  { font-size: 14px; color: var(--texto-2); line-height: 1.6; margin-bottom: 24px; }
      `}</style>
    </div>
  )
}
