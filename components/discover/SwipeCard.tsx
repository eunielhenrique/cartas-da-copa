'use client'

import { useEffect, useRef, useState } from 'react'
import type { DiscoverUser } from '@/types/database'
import { HeartIcon, XIcon, MapPinIcon, ArrowUpRightIcon, ArrowDownLeftIcon } from '@/components/ui/Icons'

interface SwipeCardProps {
  user: DiscoverUser
  isTop: boolean
  stackIndex: number // 0 = topo, 1 = segunda, 2 = terceira
  onSwipe: (action: 'like' | 'skip') => void
}

export function SwipeCard({ user, isTop, stackIndex, onSwipe }: SwipeCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [rotation, setRotation] = useState(0)
  const [intent, setIntent] = useState<'like' | 'skip' | null>(null)
  const startPos = useRef({ x: 0, y: 0 })

  const THRESHOLD = 80 // px para confirmar swipe

  // ── Drag/Touch handlers ──────────────────────────────────────
  const onPointerDown = (e: React.PointerEvent) => {
    if (!isTop) return
    setDragging(true)
    startPos.current = { x: e.clientX, y: e.clientY }
    cardRef.current?.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging || !isTop) return
    const dx = e.clientX - startPos.current.x
    const dy = e.clientY - startPos.current.y
    setOffset({ x: dx, y: dy })
    setRotation(dx * 0.06)
    setIntent(dx > 20 ? 'like' : dx < -20 ? 'skip' : null)
  }

  const onPointerUp = () => {
    if (!dragging || !isTop) return
    setDragging(false)

    if (Math.abs(offset.x) > THRESHOLD) {
      const action = offset.x > 0 ? 'like' : 'skip'
      // Anima o card para fora
      const dir = action === 'like' ? 1 : -1
      setOffset({ x: dir * 600, y: offset.y })
      setRotation(dir * 30)
      setTimeout(() => onSwipe(action), 300)
    } else {
      // Voltar para o centro
      setOffset({ x: 0, y: 0 })
      setRotation(0)
      setIntent(null)
    }
  }

  // Stack transform para cards abaixo
  const stackScale = stackIndex === 0 ? 1 : stackIndex === 1 ? 0.94 : 0.88
  const stackY = stackIndex === 0 ? 0 : stackIndex === 1 ? 14 : 26

  const cardStyle: React.CSSProperties = isTop
    ? {
        transform: `translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg)`,
        transition: dragging ? 'none' : 'transform 0.4s cubic-bezier(0.25,1,0.5,1)',
        cursor: dragging ? 'grabbing' : 'grab',
        zIndex: 10,
      }
    : {
        transform: `translateY(${stackY}px) scale(${stackScale})`,
        transition: 'transform 0.3s ease',
        zIndex: 10 - stackIndex,
        pointerEvents: 'none',
      }

  const initials = (user.display_name ?? '?')
    .split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()

  return (
    <div
      ref={cardRef}
      className="swipe-card"
      style={cardStyle}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* Overlay de intent */}
      {isTop && intent === 'like' && (
        <div className="swipe-overlay swipe-overlay-like">
          <span className="swipe-stamp" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            TROCA! <HeartIcon size={24} fill="var(--verde)" />
          </span>
        </div>
      )}
      {isTop && intent === 'skip' && (
        <div className="swipe-overlay swipe-overlay-skip">
          <span className="swipe-stamp" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            PULAR <XIcon size={24} />
          </span>
        </div>
      )}

      {/* Avatar / Topo do card */}
      <div className="swipe-card-avatar-wrap">
        <div className={`swipe-avatar ${user.avatar_url ? '' : 'swipe-avatar-initials'}`}>
          {user.avatar_url
            // eslint-disable-next-line @next/next-eslint/no-img-element
            ? <img src={user.avatar_url} alt={user.display_name} />
            : <span>{initials}</span>
          }
        </div>

        {/* Info flutuante sobre o avatar */}
        <div className="swipe-card-info-overlay">
          <div className="swipe-card-name">{user.display_name}</div>
          <div className="swipe-card-location" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <MapPinIcon size={14} className="text-verde" />
            <span>{[user.neighborhood, user.city].filter(Boolean).join(', ')}</span>
            {user.distance_km != null && (
              <span className="swipe-distance"> · {user.distance_km.toFixed(1)} km</span>
            )}
          </div>
        </div>
      </div>

      {/* Corpo do card */}
      <div className="swipe-card-body">
        {/* Score bar */}
        <div className="swipe-score-row">
          <span className="swipe-score-label">Compatibilidade</span>
          <span className="swipe-score-value">{user.score} figurinhas</span>
        </div>
        <div className="swipe-score-bar-wrap">
          <div
            className="swipe-score-bar-fill"
            style={{ width: `${Math.min((user.score / 20) * 100, 100)}%` }}
          />
        </div>

        {/* Pills de troca */}
        <div className="swipe-pills-grid">
          <div className="swipe-pill-group swipe-pill-give">
            <span className="swipe-pill-icon"><ArrowUpRightIcon size={16} /></span>
            <div>
              <div className="swipe-pill-count">{user.i_give} que você dá</div>
              <div className="swipe-pill-codes">
                {user.stickers_i_give.slice(0, 5).join(' · ')}
                {user.stickers_i_give.length > 5 && ` +${user.stickers_i_give.length - 5}`}
              </div>
            </div>
          </div>

          <div className="swipe-pill-group swipe-pill-receive">
            <span className="swipe-pill-icon"><ArrowDownLeftIcon size={16} /></span>
            <div>
              <div className="swipe-pill-count">{user.i_receive} que você recebe</div>
              <div className="swipe-pill-codes">
                {user.stickers_i_receive.slice(0, 5).join(' · ')}
                {user.stickers_i_receive.length > 5 && ` +${user.stickers_i_receive.length - 5}`}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .swipe-card {
          position: absolute;
          width: 100%;
          max-width: 380px;
          border-radius: 24px;
          background: var(--card);
          border: 1px solid var(--borda-2);
          overflow: hidden;
          box-shadow: 0 12px 40px rgba(0,0,0,0.5);
          user-select: none;
          -webkit-user-select: none;
          touch-action: none;
        }

        /* Avatar area */
        .swipe-card-avatar-wrap {
          position: relative;
          height: 280px;
          background: linear-gradient(135deg, #0A2463 0%, #07090F 100%);
          overflow: hidden;
        }

        .swipe-avatar {
          width: 100%;
          height: 100%;
        }

        .swipe-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .swipe-avatar-initials {
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, var(--azul), var(--verde));
        }

        .swipe-avatar-initials span {
          font-family: var(--font-display);
          font-size: 96px;
          color: rgba(255,255,255,0.15);
          letter-spacing: 4px;
        }

        .swipe-card-info-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 48px 20px 16px;
          background: linear-gradient(to top, rgba(7,9,15,0.95) 0%, transparent 100%);
        }

        .swipe-card-name {
          font-family: var(--font-display);
          font-size: 28px;
          letter-spacing: 1px;
          color: var(--texto);
          line-height: 1;
          margin-bottom: 6px;
        }

        .swipe-card-location {
          font-size: 13px;
          color: var(--texto-2);
        }

        .swipe-distance {
          color: var(--verde);
          font-weight: 600;
        }

        /* Corpo */
        .swipe-card-body {
          padding: 16px 20px 20px;
        }

        /* Score bar */
        .swipe-score-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .swipe-score-label {
          font-size: 11px;
          color: var(--muted);
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }

        .swipe-score-value {
          font-size: 12px;
          font-weight: 700;
          color: var(--verde);
        }

        .swipe-score-bar-wrap {
          height: 4px;
          background: var(--borda);
          border-radius: 99px;
          margin-bottom: 16px;
          overflow: hidden;
        }

        .swipe-score-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--verde), var(--ouro));
          border-radius: 99px;
          transition: width 0.6s var(--ease-out);
        }

        /* Pills grid */
        .swipe-pills-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .swipe-pill-group {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          padding: 10px 12px;
          border-radius: 14px;
        }

        .swipe-pill-give {
          background: rgba(0,200,83,0.08);
          border: 1px solid rgba(0,200,83,0.2);
        }

        .swipe-pill-receive {
          background: rgba(255,215,0,0.06);
          border: 1px solid rgba(255,215,0,0.2);
        }

        .swipe-pill-icon {
          font-size: 16px;
          line-height: 1;
          margin-top: 2px;
        }

        .swipe-pill-count {
          font-size: 11px;
          font-weight: 700;
          color: var(--texto);
          margin-bottom: 3px;
        }

        .swipe-pill-codes {
          font-size: 10px;
          color: var(--muted);
          line-height: 1.4;
          word-break: break-all;
        }

        /* Overlays de swipe intent */
        .swipe-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: flex-start;
          justify-content: flex-start;
          padding: 32px;
          z-index: 20;
          pointer-events: none;
          border-radius: 24px;
        }

        .swipe-overlay-like {
          background: rgba(0,200,83,0.12);
          border: 3px solid rgba(0,200,83,0.6);
        }

        .swipe-overlay-skip {
          background: rgba(229,57,53,0.12);
          border: 3px solid rgba(229,57,53,0.5);
          justify-content: flex-end;
        }

        .swipe-stamp {
          font-family: var(--font-display);
          font-size: 28px;
          letter-spacing: 2px;
          padding: 6px 14px;
          border-radius: 8px;
          transform: rotate(-12deg);
        }

        .swipe-overlay-like .swipe-stamp {
          color: var(--verde);
          border: 3px solid var(--verde);
          transform: rotate(-12deg);
        }

        .swipe-overlay-skip .swipe-stamp {
          color: var(--vermelho);
          border: 3px solid var(--vermelho);
          transform: rotate(12deg);
        }
      `}</style>
    </div>
  )
}
