'use client'

import { MapPinIcon, TargetIcon } from '@/components/ui/Icons'

interface RadiusSliderProps {
  value: number
  onChange: (km: number) => void
  onLocate: () => void
  locating: boolean
  hasLocation: boolean
}

const RADIUS_OPTIONS = [5, 10, 25, 50, 100, 200]

export function RadiusSlider({ value, onChange, onLocate, locating, hasLocation }: RadiusSliderProps) {
  return (
    <div className="radius-wrap">
      {/* Anéis concêntricos animados */}
      <div className="radius-rings" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="radius-ring"
            style={{ '--i': i } as React.CSSProperties}
          />
        ))}
        <div className="radius-pin" style={{ display: 'inline-flex', color: 'var(--vermelho)' }}><MapPinIcon size={18} /></div>
      </div>

      {/* Seletor de raio */}
      <div className="radius-content">
        <div className="radius-header">
          <span className="radius-label">Raio de busca</span>
          <span className="radius-value">{value} km</span>
        </div>

        {/* Chips de opções rápidas */}
        <div className="radius-chips">
          {RADIUS_OPTIONS.map((km) => (
            <button
              key={km}
              className={`radius-chip ${value === km ? 'active' : ''}`}
              onClick={() => onChange(km)}
              aria-label={`${km} quilômetros`}
            >
              {km < 1000 ? `${km}km` : `${km / 1000}k`}
            </button>
          ))}
        </div>

        {/* Botão de localização GPS */}
        <button
          className={`btn ${hasLocation ? 'btn-secondary' : 'btn-primary'} btn-sm radius-gps-btn`}
          onClick={onLocate}
          disabled={locating}
          id="gps-locate-btn"
        >
          {locating ? (
            <>
              <span className="radius-spinner" aria-hidden="true" />
              Localizando…
            </>
          ) : hasLocation ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><MapPinIcon size={14} /> Localização ativa</span>
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><TargetIcon size={14} /> Usar minha localização</span>
          )}
        </button>
      </div>

      <style>{`
        .radius-wrap {
          display: flex;
          align-items: center;
          gap: 16px;
          background: var(--card);
          border: 1px solid var(--borda);
          border-radius: 20px;
          padding: 16px 20px;
          margin: 0 16px 16px;
        }

        /* Anéis */
        .radius-rings {
          position: relative;
          width: 56px;
          height: 56px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .radius-ring {
          position: absolute;
          border-radius: 50%;
          border: 1.5px solid rgba(0,200,83,0.3);
          animation: ringExpand 2s ease-in-out infinite;
          animation-delay: calc(var(--i) * 0.55s);
          width:  calc(var(--i) * 18px + 14px);
          height: calc(var(--i) * 18px + 14px);
        }

        @keyframes ringExpand {
          0%   { transform: scale(0.85); opacity: 0.6; }
          50%  { transform: scale(1);    opacity: 0.3; }
          100% { transform: scale(0.85); opacity: 0.6; }
        }

        .radius-pin {
          font-size: 20px;
          z-index: 2;
          filter: drop-shadow(0 0 6px rgba(0,200,83,0.8));
        }

        /* Conteúdo */
        .radius-content {
          flex: 1;
          min-width: 0;
        }

        .radius-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .radius-label {
          font-size: 11px;
          color: var(--muted);
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }

        .radius-value {
          font-family: var(--font-display);
          font-size: 18px;
          color: var(--verde);
          letter-spacing: 1px;
        }

        /* Chips */
        .radius-chips {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
          margin-bottom: 10px;
        }

        .radius-chip {
          background: var(--card-2);
          border: 1px solid var(--borda);
          border-radius: 99px;
          padding: 4px 10px;
          font-size: 11px;
          font-weight: 600;
          color: var(--texto-2);
          cursor: pointer;
          transition: all 0.15s;
          font-family: var(--font-body);
        }

        .radius-chip.active {
          background: rgba(0,200,83,0.15);
          border-color: var(--verde);
          color: var(--verde);
        }

        .radius-chip:active {
          transform: scale(0.95);
        }

        /* GPS button */
        .radius-gps-btn {
          width: 100%;
          justify-content: center;
        }

        /* Spinner */
        .radius-spinner {
          width: 12px;
          height: 12px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          display: inline-block;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
