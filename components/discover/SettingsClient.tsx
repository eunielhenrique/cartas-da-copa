'use client'

import { useState } from 'react'
import { MapPinIcon, TargetIcon, GlobeIcon } from '@/components/ui/Icons'
import { useRouter } from 'next/navigation'

interface SettingsClientProps {
  initialRadius: number
  hasLocation: boolean
}

const RADIUS_OPTIONS = [5, 10, 25, 50, 100, 200]

export function SettingsClient({ initialRadius, hasLocation }: SettingsClientProps) {
  const router = useRouter()
  const [radius, setRadius] = useState(initialRadius)
  const [locating, setLocating] = useState(false)
  const [locationOk, setLocationOk] = useState(hasLocation)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const handleLocate = () => {
    if (!navigator.geolocation) {
      showToast('Geolocalização não suportada')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        setLocating(false)
        setSaving(true)
        try {
          const res = await fetch('/api/profile/location', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lat: latitude, lng: longitude, geo_radius_km: radius }),
          })
          if (res.ok) {
            setLocationOk(true)
             showToast('Localização salva!')
            router.refresh()
          }
        } catch {
          showToast('Erro ao salvar localização')
        } finally {
          setSaving(false)
        }
      },
      () => {
        setLocating(false)
        showToast('Não foi possível obter localização')
      },
      { timeout: 10000 }
    )
  }

  const handleSaveRadius = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/profile/location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ geo_radius_km: radius }),
      })
      if (res.ok) showToast('Raio de busca atualizado!')
    } catch {
      showToast('Erro ao salvar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="settings-root">
      <header className="settings-header">
        <h1 className="settings-title">Configurações</h1>
        <p className="settings-sub">Geolocalização e preferências de descoberta</p>
      </header>

      {/* Seção Localização */}
      <section className="settings-section">
        <div className="settings-section-header">
          <span className="settings-section-icon" style={{ display: 'inline-flex', color: 'var(--vermelho)' }}><MapPinIcon size={20} /></span>
          <div>
            <div className="settings-section-title">Sua localização</div>
            <div className="settings-section-desc">Necessária para encontrar colecionadores próximos</div>
          </div>
          {locationOk && <span className="badge badge-verde">Ativa</span>}
        </div>

        <button
          className={`btn ${locationOk ? 'btn-secondary' : 'btn-primary'} btn-full`}
          onClick={handleLocate}
          disabled={locating || saving}
          id="settings-locate-btn"
        >
          {locating ? (
            <><span className="settings-spinner" /> Localizando…</>
          ) : locationOk ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', justifyContent: 'center', width: '100%' }}>
              <MapPinIcon size={16} /> Atualizar localização
            </span>
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', justifyContent: 'center', width: '100%' }}>
              <TargetIcon size={16} /> Ativar localização
            </span>
          )}
        </button>
      </section>

      {/* Seção Raio */}
      <section className="settings-section">
        <div className="settings-section-header">
          <span className="settings-section-icon" style={{ display: 'inline-flex', color: 'var(--fwc-blue)' }}><GlobeIcon size={20} /></span>
          <div>
            <div className="settings-section-title">Raio de busca</div>
            <div className="settings-section-desc">Distância máxima para encontrar trocas</div>
          </div>
          <span className="settings-radius-badge">{radius}km</span>
        </div>

        <div className="settings-chips">
          {RADIUS_OPTIONS.map(km => (
            <button
              key={km}
              className={`settings-chip ${radius === km ? 'active' : ''}`}
              onClick={() => setRadius(km)}
            >
              {km}km
            </button>
          ))}
        </div>

        <button
          className="btn btn-secondary btn-full"
          onClick={handleSaveRadius}
          disabled={saving}
          id="settings-save-radius-btn"
        >
          {saving ? 'Salvando…' : 'Salvar raio'}
        </button>
      </section>

      {/* Toast */}
      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>

      <style>{`
        .settings-root {
          padding: 0 0 20px;
        }

        .settings-header {
          padding: 20px 20px 16px;
        }

        .settings-title {
          font-family: var(--font-display);
          font-size: 28px;
          letter-spacing: 1px;
        }

        .settings-sub {
          font-size: 12px;
          color: var(--muted);
          margin-top: 3px;
        }

        .settings-section {
          background: var(--card);
          border: 1px solid var(--borda);
          border-radius: 20px;
          padding: 20px;
          margin: 0 16px 12px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .settings-section-header {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .settings-section-icon {
          font-size: 24px;
          flex-shrink: 0;
        }

        .settings-section-title {
          font-size: 15px;
          font-weight: 600;
        }

        .settings-section-desc {
          font-size: 12px;
          color: var(--muted);
          margin-top: 2px;
        }

        .settings-section-header .badge {
          margin-left: auto;
        }

        .settings-radius-badge {
          margin-left: auto;
          font-family: var(--font-display);
          font-size: 20px;
          color: var(--verde);
          letter-spacing: 1px;
        }

        .settings-chips {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .settings-chip {
          background: var(--card-2);
          border: 1px solid var(--borda);
          border-radius: 99px;
          padding: 6px 14px;
          font-size: 13px;
          font-weight: 600;
          color: var(--texto-2);
          cursor: pointer;
          font-family: var(--font-body);
          transition: all 0.15s;
        }

        .settings-chip.active {
          background: rgba(0,200,83,0.15);
          border-color: var(--verde);
          color: var(--verde);
        }

        .settings-chip:active { transform: scale(0.95); }

        .settings-spinner {
          display: inline-block;
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          vertical-align: middle;
          margin-right: 6px;
        }

        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
