'use client'

import { useRouter } from 'next/navigation'
import { CardsIcon, MessageIcon } from '@/components/ui/Icons'

interface MatchCelebrationProps {
  userName: string
  onClose: () => void
  chatUrl: string
}

export function MatchCelebration({ userName, onClose, chatUrl }: MatchCelebrationProps) {
  const router = useRouter()

  return (
    <div className="match-overlay" onClick={onClose}>
      {/* Partículas */}
      <div className="match-particles" aria-hidden="true">
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} className="match-particle" style={{
            '--delay': `${i * 0.08}s`,
            '--angle': `${(i / 16) * 360}deg`,
            '--color': i % 3 === 0 ? 'var(--verde)' : i % 3 === 1 ? 'var(--ouro)' : '#fff',
          } as React.CSSProperties} />
        ))}
      </div>

      <div className="match-card" onClick={(e) => e.stopPropagation()}>
        {/* Ícone animado */}
        <div className="match-icon-wrap">
          <div className="match-icon-ring" aria-hidden="true" />
          <span className="match-icon" style={{ display: 'inline-flex', color: 'var(--verde)' }}><CardsIcon size={40} /></span>
        </div>

        <div className="match-badge">É UMA TROCA!</div>

        <h2 className="match-title">
          Você e <span className="match-name">{userName}</span><br />
          podem trocar figurinhas!
        </h2>

        <p className="match-sub">
          Vocês têm figurinhas que o outro precisa.<br />
          Que tal combinar a troca agora?
        </p>

        <div className="match-actions">
          <button
            className="btn btn-primary btn-lg match-chat-btn"
            onClick={() => router.push(chatUrl)}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', justifyContent: 'center', width: '100%' }}>
              <MessageIcon size={20} /> Abrir Chat
            </span>
          </button>
          <button
            className="btn btn-ghost"
            onClick={onClose}
          >
            Continuar descobrindo
          </button>
        </div>
      </div>

      <style>{`
        .match-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.85);
          backdrop-filter: blur(8px);
          z-index: 500;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          animation: fadeIn 0.3s ease;
        }

        .match-card {
          background: var(--card);
          border: 1px solid var(--borda-2);
          border-radius: 28px;
          padding: 40px 28px 32px;
          text-align: center;
          max-width: 360px;
          width: 100%;
          position: relative;
          animation: slideUp 0.4s cubic-bezier(0.34,1.56,0.64,1);
          box-shadow: 0 0 80px rgba(0,200,83,0.2), 0 24px 60px rgba(0,0,0,0.6);
        }

        .match-icon-wrap {
          position: relative;
          width: 80px;
          height: 80px;
          margin: 0 auto 20px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .match-icon-ring {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: 3px solid var(--verde);
          animation: ringPulse 1.5s ease infinite;
        }

        @keyframes ringPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.15); opacity: 0.5; }
        }

        .match-icon {
          font-size: 40px;
          animation: bounceIn 0.6s cubic-bezier(0.34,1.56,0.64,1) 0.2s both;
        }

        @keyframes bounceIn {
          from { transform: scale(0); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }

        .match-badge {
          display: inline-block;
          background: linear-gradient(135deg, var(--verde), var(--ouro));
          color: #000;
          font-family: var(--font-display);
          font-size: 13px;
          letter-spacing: 3px;
          padding: 5px 16px;
          border-radius: 99px;
          margin-bottom: 16px;
        }

        .match-title {
          font-family: var(--font-display);
          font-size: 26px;
          letter-spacing: 1px;
          line-height: 1.3;
          margin-bottom: 12px;
        }

        .match-name {
          color: var(--verde);
        }

        .match-sub {
          font-size: 13px;
          color: var(--texto-2);
          line-height: 1.6;
          margin-bottom: 28px;
        }

        .match-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .match-chat-btn {
          box-shadow: 0 0 24px rgba(0,200,83,0.35);
        }

        /* Particles */
        .match-particles {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 501;
        }

        .match-particle {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--color);
          animation: particleFly 1.2s var(--delay, 0s) ease both;
        }

        @keyframes particleFly {
          from { transform: translate(-50%, -50%) scale(0); opacity: 1; }
          to {
            transform: translate(
              calc(-50% + cos(var(--angle)) * 180px),
              calc(-50% + sin(var(--angle)) * 180px)
            ) scale(0.3);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  )
}
