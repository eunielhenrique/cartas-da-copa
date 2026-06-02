'use client'

import { XIcon, HeartIcon } from '@/components/ui/Icons'

interface ActionButtonsProps {
  onSkip: () => void
  onLike: () => void
  disabled: boolean
}

export function ActionButtons({ onSkip, onLike, disabled }: ActionButtonsProps) {
  return (
    <div className="action-buttons">
      <button
        className="action-btn action-skip"
        onClick={onSkip}
        disabled={disabled}
        aria-label="Pular"
        id="swipe-skip-btn"
      >
        <span className="action-btn-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <XIcon size={22} />
        </span>
      </button>

      <button
        className="action-btn action-like"
        onClick={onLike}
        disabled={disabled}
        aria-label="Quero trocar"
        id="swipe-like-btn"
      >
        <span className="action-btn-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <HeartIcon size={28} fill="var(--verde)" />
        </span>
      </button>

      <style>{`
        .action-buttons {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 40px;
          padding: 24px 0 8px;
        }

        .action-btn {
          border: none;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s cubic-bezier(0.34,1.56,0.64,1);
          position: relative;
          font-family: var(--font-body);
        }

        .action-btn:disabled {
          opacity: 0.3;
          cursor: not-allowed;
          transform: none !important;
        }

        .action-btn:not(:disabled):active {
          transform: scale(0.88);
        }

        .action-btn:not(:disabled):hover {
          transform: scale(1.08);
        }

        /* Skip */
        .action-skip {
          width: 60px;
          height: 60px;
          background: rgba(229,57,53,0.12);
          border: 2px solid rgba(229,57,53,0.35);
          box-shadow: 0 4px 20px rgba(229,57,53,0.15);
        }

        .action-skip:not(:disabled):hover {
          background: rgba(229,57,53,0.22);
          border-color: var(--vermelho);
          box-shadow: 0 0 24px rgba(229,57,53,0.35);
        }

        .action-skip .action-btn-icon {
          font-size: 22px;
          color: var(--vermelho);
        }

        /* Like */
        .action-like {
          width: 72px;
          height: 72px;
          background: rgba(0,200,83,0.12);
          border: 2px solid rgba(0,200,83,0.4);
          box-shadow: 0 4px 24px rgba(0,200,83,0.2);
        }

        .action-like:not(:disabled):hover {
          background: rgba(0,200,83,0.22);
          border-color: var(--verde);
          box-shadow: 0 0 32px rgba(0,200,83,0.4);
        }

        .action-like .action-btn-icon {
          font-size: 28px;
        }
      `}</style>
    </div>
  )
}
