'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import type { StickerStatus } from '@/types/database'
import { RepeatIcon, CheckIcon, XIcon, ListIcon, SearchIcon, GlobeIcon, CardsIcon } from '@/components/ui/Icons'

// ── Tipos ──────────────────────────────────────────────────
interface StickerData {
  sticker_id: number
  status: StickerStatus
  quantity: number
  sticker: {
    id: number
    code: string
    country_code: string
    country_name: string
    flag_emoji: string
    number: number
    sticker_type: string
  }
}

type FilterTab = 'todos' | 'tenho' | 'repetidas' | 'faltam'
type StatusCycle = 'unmarked' | 'have' | 'duplicate' | 'need'

const STATUS_CYCLE: StatusCycle[] = ['unmarked', 'have', 'duplicate', 'need']

const STATUS_CONFIG = {
  unmarked: { label: '—',    bg: 'var(--card-2)',      border: 'var(--borda)',       text: 'var(--muted)'  },
  have:     { label: '✓',    bg: 'var(--tenho-bg)',    border: 'var(--tenho-borda)', text: 'var(--verde)'  },
  duplicate:{ label: '2×',   bg: 'var(--rep-bg)',      border: 'var(--rep-borda)',   text: 'var(--ouro)'   },
  need:     { label: '✗',    bg: 'var(--falta-bg)',    border: 'var(--falta-borda)', text: 'var(--vermelho)'},
}

const COUNTRY_ISO_MAP: Record<string, string> = {
  'BRA': 'br', 'ARG': 'ar', 'FRA': 'fr', 'GER': 'de', 'ESP': 'es',
  'POR': 'pt', 'MEX': 'mx', 'KOR': 'kr', 'CAN': 'ca', 'ITA': 'it',
  'USA': 'us',
}

function getCountryFlagUrl(countryCode: string) {
  const iso = COUNTRY_ISO_MAP[countryCode.toUpperCase()] || 'un'
  return `https://flagcdn.com/w80/${iso}.png`
}

function getStickerImageUrl(code: string) {
  const cleanCode = code.toLowerCase().replace(/\s+/g, '')
  return `/api/sticker-image?code=${cleanCode}`
}

// ── Componente principal ───────────────────────────────────
export default function AlbumClient({ initialData }: { initialData: StickerData[] }) {
  const [stickers, setStickers] = useState<StickerData[]>(initialData)
  const [filter, setFilter] = useState<FilterTab>('todos')
  const [search, setSearch] = useState('')
  const [saving, setSaving] = useState<Set<number>>(new Set())
  const [toast, setToast] = useState('')
  const [toastVisible, setToastVisible] = useState(false)
  const [selectedCountry, setSelectedCountry] = useState<string>('todos')
  const [editMode, setEditMode] = useState<'normal' | 'troca' | 'tenho' | 'falta'>('normal')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [activeSticker, setActiveSticker] = useState<StickerData | null>(null)
  const [scrollTop, setScrollTop] = useState(0)

  // Lock scroll of simulator content when drawer is open
  useEffect(() => {
    if (activeSticker !== null) {
      const content = document.querySelector('.sim-content')
      if (content) {
        setScrollTop(content.scrollTop)
        ;(content as HTMLElement).style.overflowY = 'hidden'
      }
    } else {
      const content = document.querySelector('.sim-content')
      if (content) {
        ;(content as HTMLElement).style.overflowY = 'auto'
      }
    }
    return () => {
      const content = document.querySelector('.sim-content')
      if (content) {
        ;(content as HTMLElement).style.overflowY = 'auto'
      }
    }
  }, [activeSticker])

  // ── Lista de Seleções para Filtro ───────────────────────
  const countriesList = useMemo(() => {
    const seen = new Set<string>()
    const list: { code: string; name: string; flag: string }[] = []
    for (const s of stickers) {
      const code = s.sticker.country_code
      if (!seen.has(code)) {
        seen.add(code)
        list.push({
          code,
          name: s.sticker.country_name,
          flag: s.sticker.flag_emoji,
        })
      }
    }
    return list.sort((a, b) => a.name.localeCompare(b.name))
  }, [stickers])

  // ── Estatísticas por Seleção ──────────────────────────────
  const countryStats = useMemo(() => {
    const statsMap = new Map<string, { total: number; marked: number; pct: number }>()
    for (const s of stickers) {
      const code = s.sticker.country_code
      if (!statsMap.has(code)) {
        statsMap.set(code, { total: 0, marked: 0, pct: 0 })
      }
      const st = statsMap.get(code)!
      st.total++
      if (s.status !== 'unmarked') {
        st.marked++
      }
    }
    for (const [code, st] of statsMap.entries()) {
      st.pct = st.total > 0 ? Math.round((st.marked / st.total) * 100) : 0
    }
    return statsMap
  }, [stickers])

  // ── Navegação Passo a Passo ────────────────────────────────
  const nextCountry = useMemo(() => {
    if (selectedCountry === 'todos') return null
    const idx = countriesList.findIndex((c) => c.code === selectedCountry)
    if (idx === -1) return null
    const nextIdx = idx + 1
    if (nextIdx < countriesList.length) {
      return countriesList[nextIdx]
    }
    return null
  }, [selectedCountry, countriesList])

  // ── Estatísticas Gerais ─────────────────────────────────────
  const stats = useMemo(() => {
    const tenho     = stickers.filter((s) => s.status === 'have').length
    const repetidas = stickers.filter((s) => s.status === 'duplicate').length
    const faltam    = stickers.filter((s) => s.status === 'need').length
    const total     = stickers.length
    const marcadas  = tenho + repetidas + faltam
    const pct       = total > 0 ? Math.round((marcadas / total) * 100) : 0
    return { tenho, repetidas, faltam, total, marcadas, pct }
  }, [stickers])

  // ── Agrupamento por seleção ───────────────────────────────
  const groupedByCountry = useMemo(() => {
    const filtered = stickers.filter((s) => {
      if (filter === 'tenho')     return s.status === 'have'
      if (filter === 'repetidas') return s.status === 'duplicate'
      if (filter === 'faltam')    return s.status === 'need'
      return true
    }).filter((s) => {
      // Filtro de seleção selecionada
      if (selectedCountry !== 'todos' && s.sticker.country_code !== selectedCountry) {
        return false
      }

      if (!search) return true
      const q = search.toLowerCase()
      return (
        s.sticker.country_name.toLowerCase().includes(q) ||
        s.sticker.code.toLowerCase().includes(q) ||
        String(s.sticker.number).includes(q)
      )
    })

    const groups = new Map<string, StickerData[]>()
    for (const s of filtered) {
      const key = s.sticker.country_code
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key)!.push(s)
    }
    return Array.from(groups.entries()).map(([, stickers]) => ({
      country_code: stickers[0].sticker.country_code,
      country_name: stickers[0].sticker.country_name,
      flag: stickers[0].sticker.flag_emoji,
      stickers: stickers.sort((a, b) => a.sticker.number - b.sticker.number),
    }))
  }, [stickers, filter, search, selectedCountry])

  // ── Toast ─────────────────────────────────────────────────
  const showToast = useCallback((msg: string) => {
    setToast(msg)
    setToastVisible(true)
    setTimeout(() => setToastVisible(false), 2000)
  }, [])

  // ── Atualizar status da figurinha com Rollback Otimista ───
  const updateStickerStatus = useCallback(async (stickerId: number, nextStatus: StickerStatus, previousStatus: StickerStatus) => {
    // Otimista: atualiza UI imediatamente
    setStickers((prev) =>
      prev.map((s) =>
        s.sticker_id === stickerId ? { ...s, status: nextStatus } : s
      )
    )

    setSaving((prev) => new Set(prev).add(stickerId))

    try {
      const res = await fetch('/api/stickers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sticker_id: stickerId, status: nextStatus }),
      })

      if (!res.ok) throw new Error('Falha ao salvar')

      const labels: Record<StickerStatus, string> = {
        unmarked:  'Desmarcada',
        have:      'Tenho',
        duplicate: 'Repetida (Troca)',
        need:      'Falta',
      }
      showToast(labels[nextStatus])

      // Dispara recálculo de matches em background
      if (nextStatus !== 'unmarked') {
        fetch('/api/match-engine', { method: 'POST' }).catch(() => {})
      }
    } catch {
      // Reverte em caso de erro
      setStickers((prev) =>
        prev.map((s) =>
          s.sticker_id === stickerId ? { ...s, status: previousStatus } : s
        )
      )
      showToast('Erro ao salvar')
    } finally {
      setSaving((prev) => {
        const next = new Set(prev)
        next.delete(stickerId)
        return next
      })
    }
  }, [showToast])

  // ── Avançar para Próxima Seleção ───────────────────────────
  const handleNextCountry = useCallback(() => {
    if (nextCountry) {
      setSelectedCountry(nextCountry.code)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      showToast(`Avançando para ${nextCountry.name}`)
    } else {
      setSelectedCountry('todos')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      showToast('Álbum revisado com sucesso!')
    }
  }, [nextCountry, showToast])

  // ── Gerenciador de Clique por Modo de Edição ───────────────
  const handleStickerClick = useCallback((s: StickerData) => {
    if (editMode === 'normal') {
      setActiveSticker(s)
    } else {
      let nextStatus: StickerStatus = 'unmarked'
      if (editMode === 'troca') {
        nextStatus = s.status === 'duplicate' ? 'have' : 'duplicate'
      } else if (editMode === 'tenho') {
        nextStatus = s.status === 'have' ? 'unmarked' : 'have'
      } else if (editMode === 'falta') {
        nextStatus = s.status === 'need' ? 'unmarked' : 'need'
      }
      updateStickerStatus(s.sticker_id, nextStatus, s.status)
    }
  }, [editMode, updateStickerStatus])

  // ── Gerenciador de Clique do Bottom Sheet ─────────────────
  const handleDrawerSelectStatus = useCallback(async (nextStatus: StickerStatus) => {
    if (!activeSticker) return
    const prevStatus = activeSticker.status
    
    // Fecha o drawer imediatamente para um visual responsivo e rápido
    setActiveSticker(null)
    
    // Faz a atualização assíncrona
    await updateStickerStatus(activeSticker.sticker_id, nextStatus, prevStatus)
  }, [activeSticker, updateStickerStatus])

  // ── Renderizador de Célula de Figurinha ──────────────────
  const renderStickerCell = (s: StickerData) => {
    const isSaving = saving.has(s.sticker_id)
    const imgUrl = getStickerImageUrl(s.sticker.code)
    
    let isChecked = false
    let checkIcon: React.ReactNode = null
    let cellClass = ''
    
    if (editMode === 'troca') {
      isChecked = s.status === 'duplicate'
      checkIcon = <RepeatIcon size={14} />
      cellClass = isChecked ? 'ticked ticked-troca' : 'ticked-inactive'
    } else if (editMode === 'tenho') {
      isChecked = s.status === 'have'
      checkIcon = <CheckIcon size={14} />
      cellClass = isChecked ? 'ticked ticked-tenho' : 'ticked-inactive'
    } else if (editMode === 'falta') {
      isChecked = s.status === 'need'
      checkIcon = <XIcon size={14} />
      cellClass = isChecked ? 'ticked ticked-falta' : 'ticked-inactive'
    } else {
      cellClass = `ticked-${s.status}`
    }

    const cfg = STATUS_CONFIG[s.status as StatusCycle] || STATUS_CONFIG.unmarked

    return (
      <button
        key={s.sticker_id}
        id={`sticker-${s.sticker.code}`}
        className={`sticker-cell ${s.sticker.number === 13 || s.sticker.number === 29 || s.sticker.number === 30 ? 'horizontal' : ''} ${isSaving ? 'saving' : ''} ${cellClass} ${s.status}`}
        onClick={() => handleStickerClick(s)}
        title={`${s.sticker.code} — ${s.sticker.country_name} #${s.sticker.number}`}
        aria-label={`Figurinha ${s.sticker.code}`}
      >
        <img
          src={imgUrl}
          alt={s.sticker.code}
          className="sticker-img"
          loading="lazy"
        />

        {s.status !== 'unmarked' && <div className="sticker-shadow-overlay" />}

        <span className="sticker-num">{s.sticker.number}</span>

        {editMode === 'normal' && s.status !== 'unmarked' && (
          <span className="sticker-badge">
            {s.status === 'have' && <CheckIcon size={8} />}
            {s.status === 'duplicate' && '2×'}
            {s.status === 'need' && <XIcon size={8} />}
          </span>
        )}

        {editMode !== 'normal' && (
          <div className={`sticker-checkbox ${isChecked ? 'checked' : ''}`}>
            {isChecked && <span className="checkbox-icon">{checkIcon}</span>}
          </div>
        )}
      </button>
    )
  }

  return (
    <div className="album-root">

      {/* ── HEADER ───────────────────────────────────────── */}
      <header className="album-header">
        <div>
          <h1 className="album-title">Meu Álbum</h1>
          <p className="album-subtitle">Copa do Mundo 2026</p>
        </div>
        <div className="album-pct-badge">
          <span className="album-pct-num">{stats.pct}%</span>
          <span className="album-pct-label">completo</span>
        </div>
      </header>

      {/* ── STATS ────────────────────────────────────────── */}
      <div className="album-stats">
        <div className="album-stat">
          <span className="album-stat-num" style={{ color: 'var(--verde)' }}>{stats.tenho}</span>
          <span className="album-stat-label">Tenho</span>
        </div>
        <div className="album-stat">
          <span className="album-stat-num" style={{ color: 'var(--ouro)' }}>{stats.repetidas}</span>
          <span className="album-stat-label">Repetidas</span>
        </div>
        <div className="album-stat">
          <span className="album-stat-num" style={{ color: 'var(--vermelho)' }}>{stats.faltam}</span>
          <span className="album-stat-label">Faltam</span>
        </div>
        <div className="album-stat">
          <span className="album-stat-num" style={{ color: 'var(--texto-2)' }}>{stats.total - stats.marcadas}</span>
          <span className="album-stat-label">Sem marca</span>
        </div>
      </div>

      {/* Barra de progresso */}
      <div className="album-progress-wrap">
        <div className="progress-wrap">
          <div className="progress-fill" style={{ width: `${stats.pct}%` }} />
        </div>
        <span className="album-progress-label">{stats.marcadas} de {stats.total}</span>
      </div>

      {/* ── LEGENDA ──────────────────────────────────────── */}
      <div className="album-legend">
        {(Object.entries(STATUS_CONFIG) as [StatusCycle, typeof STATUS_CONFIG[StatusCycle]][]).map(([key, cfg]) => (
          <div key={key} className="album-legend-item">
            <span
              className="album-legend-dot"
              style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.text }}
            >
              {key === 'have' && <CheckIcon size={12} />}
              {key === 'duplicate' && '2×'}
              {key === 'need' && <XIcon size={12} />}
              {key === 'unmarked' && '—'}
            </span>
            <span>{
              key === 'unmarked' ? 'Sem marca' :
              key === 'have'     ? 'Tenho' :
              key === 'duplicate'? 'Repetida' : 'Falta'
            }</span>
          </div>
        ))}
      </div>

      {/* ── SELETOR DE MODO DE EDIÇÃO RÁPIDA ────────────────── */}
      <div className="album-edit-mode-selector">
        <div className="mode-selector-title">Modo de Marcação:</div>
        <div className="mode-selector-tabs">
          <button 
            className={`mode-btn ${editMode === 'normal' ? 'active' : ''}`}
            onClick={() => setEditMode('normal')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}
          >
            <span><ListIcon size={14} /></span> Ciclar
          </button>
          <button 
            className={`mode-btn mode-btn-troca ${editMode === 'troca' ? 'active' : ''}`}
            onClick={() => setEditMode('troca')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}
          >
            <span><RepeatIcon size={14} /></span> Trocas
          </button>
          <button 
            className={`mode-btn mode-btn-tenho ${editMode === 'tenho' ? 'active' : ''}`}
            onClick={() => setEditMode('tenho')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}
          >
            <span><CheckIcon size={14} style={{ color: 'var(--verde)' }} /></span> Tenho
          </button>
          <button 
            className={`mode-btn mode-btn-falta ${editMode === 'falta' ? 'active' : ''}`}
            onClick={() => setEditMode('falta')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}
          >
            <span><XIcon size={14} style={{ color: 'var(--vermelho)' }} /></span> Faltam
          </button>
        </div>
      </div>

      {/* ── BUSCA ────────────────────────────────────────── */}
      <div className="album-search-wrap">
        <span className="album-search-icon"><SearchIcon size={18} /></span>
        <input
          type="search"
          className="album-search"
          placeholder="Buscar seleção ou código..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* ── CARROSSEL DE SELEÇÕES (FILTRO POR PAÍS) ───────────────── */}
      <div className="album-country-filter scroll-x">
        <button 
          className={`country-badge ${selectedCountry === 'todos' ? 'active' : ''}`}
          onClick={() => setSelectedCountry('todos')}
        >
          <span className="country-badge-flag-fallback"><GlobeIcon size={18} /></span>
          <span className="country-badge-name">Todas</span>
        </button>
        {countriesList.map((country) => {
          const flagUrl = getCountryFlagUrl(country.code)
          const isActive = selectedCountry === country.code
          return (
            <button 
              key={country.code}
              className={`country-badge ${isActive ? 'active' : ''}`}
              onClick={() => setSelectedCountry(country.code)}
            >
              <img 
                src={flagUrl} 
                alt={country.name} 
                className="country-badge-flag-img"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const fallback = e.currentTarget.nextSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'inline';
                }}
              />
              <span className="country-badge-flag-fallback" style={{ display: 'none' }}>
                <GlobeIcon size={14} />
              </span>
              <span className="country-badge-name">{country.code}</span>
            </button>
          )
        })}
      </div>

      {/* ── FILTROS (TABS DE STATUS) ──────────────────────────────── */}
      <div className="album-tabs scroll-x">
        {([
          ['todos',     'Todos',     stats.total],
          ['tenho',     'Tenho',     stats.tenho],
          ['repetidas', 'Repetidas', stats.repetidas],
          ['faltam',    'Faltam',    stats.faltam],
        ] as [FilterTab, string, number][]).map(([tab, label, count]) => (
          <button
            key={tab}
            id={`tab-${tab}`}
            className={`album-tab ${filter === tab ? 'active' : ''}`}
            onClick={() => setFilter(tab)}
          >
            {label}
            <span className="album-tab-count">{count}</span>
          </button>
        ))}
      </div>

      {/* ── CONTEÚDO PRINCIPAL (GRID DE SELEÇÕES OU WIZARD PASSO A PASSO) ── */}
      <div className="album-content-main">
        {selectedCountry === 'todos' ? (
          <>
            {/* Seletor de Modo de Visualização */}
            <div className="album-view-mode-selector">
              <button
                className={`view-mode-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><CardsIcon size={14} /> Ver Seleções</span>
              </button>
              <button
                className={`view-mode-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><ListIcon size={14} /> Lista Geral</span>
              </button>
            </div>

            {viewMode === 'grid' ? (
              /* Grid de Seleções */
              <div className="countries-grid">
                {(search ? countriesList.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.code.toLowerCase().includes(search.toLowerCase())) : countriesList).map((country) => {
                  const flagUrl = getCountryFlagUrl(country.code)
                  const countryStat = countryStats.get(country.code) || { total: 0, marked: 0, pct: 0 }
                  return (
                    <button
                      key={country.code}
                      className="country-card"
                      onClick={() => {
                        setSelectedCountry(country.code)
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }}
                    >
                      <div className="country-card-header">
                        {flagUrl ? (
                          <img
                            src={flagUrl}
                            alt={country.name}
                            className="country-card-flag"
                          />
                        ) : (
                          <span className="country-card-flag-fallback"><GlobeIcon size={16} /></span>
                        )}
                        <span className="country-card-code">{country.code}</span>
                      </div>
                      
                      <div className="country-card-body">
                        <div className="country-card-name">{country.name}</div>
                        <div className="country-card-progress">
                          <span>{countryStat.marked} / {countryStat.total}</span>
                          <span className="country-card-pct">{countryStat.pct}%</span>
                        </div>
                        <div className="country-card-progress-bar">
                          <div
                            className="country-card-progress-fill"
                            style={{ width: `${countryStat.pct}%` }}
                          />
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            ) : (
              /* Lista Geral Agrupada */
              <div className="album-groups">
                {groupedByCountry.length === 0 ? (
                  <div className="album-empty">
                    <span><SearchIcon size={32} /></span>
                    <p>Nenhuma figurinha encontrada</p>
                  </div>
                ) : (
                  groupedByCountry.map((group) => (
                    <div key={group.country_code} className="album-group">
                      <div className="album-group-header">
                        {getCountryFlagUrl(group.country_code) ? (
                          <img 
                            src={getCountryFlagUrl(group.country_code)!} 
                            alt={group.country_name} 
                            className="album-group-flag-img"
                          />
                        ) : (
                          <span className="album-group-flag-fallback" style={{ marginRight: '6px' }}>
                            <GlobeIcon size={16} />
                          </span>
                        )}
                        <span className="album-group-name">{group.country_name}</span>
                        <span className="album-group-count">
                          {group.stickers.filter((s) => s.status !== 'unmarked').length}/{group.stickers.length}
                        </span>
                      </div>

                      <div className="album-grid">
                        {group.stickers.map((s) => renderStickerCell(s))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        ) : (
          /* Visualização de Seleção Ativa com Passo a Passo (Wizard) */
          <div className="active-country-view">
            {groupedByCountry.length === 0 ? (
              <div className="album-empty">
                <span><SearchIcon size={32} /></span>
                <p>Nenhuma figurinha encontrada para esta seleção</p>
              </div>
            ) : (
              groupedByCountry.map((group) => {
                const countryStat = countryStats.get(group.country_code) || { total: 0, marked: 0, pct: 0 }
                return (
                  <div key={group.country_code} className="album-group active-group">
                    <div className="active-country-header">
                      <div className="active-country-info">
                        {getCountryFlagUrl(group.country_code) ? (
                          <img 
                            src={getCountryFlagUrl(group.country_code)!} 
                            alt={group.country_name} 
                            className="active-country-flag"
                          />
                        ) : (
                          <span className="active-country-flag-fallback"><GlobeIcon size={24} /></span>
                        )}
                        <div>
                          <h2 className="active-country-title">{group.country_name}</h2>
                          <div className="active-country-stats">
                            {countryStat.marked} de {countryStat.total} marcadas ({countryStat.pct}%)
                          </div>
                        </div>
                      </div>
                      
                      <div className="active-country-progress-bar">
                        <div className="active-country-progress-fill" style={{ width: `${countryStat.pct}%` }} />
                      </div>
                    </div>

                    <div className="album-grid">
                      {group.stickers.map((s) => renderStickerCell(s))}
                    </div>

                    {/* Wizard Navigation Bar */}
                    <div className="wizard-nav-bar">
                      <button
                        className="wizard-btn wizard-btn-back"
                        onClick={() => {
                          setSelectedCountry('todos')
                          window.scrollTo({ top: 0, behavior: 'smooth' })
                        }}
                      >
                        ← Seleções
                      </button>

                      <button
                        className={`wizard-btn ${nextCountry ? 'wizard-btn-next' : 'wizard-btn-finish'}`}
                        onClick={handleNextCountry}
                      >
                        {nextCountry ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            Próxima: {nextCountry.code} <img src={getCountryFlagUrl(nextCountry.code)} alt="" className="country-badge-flag-img" style={{ display: 'inline-block', width: 16, height: 11, verticalAlign: 'middle' }} /> →
                          </span>
                        ) : (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            Finalizar Marcação <CheckIcon size={14} />
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        )}
      </div>

      {/* ── BOTTOM SHEET DRAWER ───────────────────────────── */}
      {activeSticker && (
        <div 
          className="bottom-sheet-overlay" 
          style={{ top: `${scrollTop}px` }}
          onClick={() => setActiveSticker(null)}
        >
          <div className="bottom-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="bottom-sheet-handle" />
            
            <div className="bottom-sheet-header">
              <div className="bottom-sheet-title-row">
                <span className="bottom-sheet-flag-img">
                  {getCountryFlagUrl(activeSticker.sticker.country_code) ? (
                    <img 
                      src={getCountryFlagUrl(activeSticker.sticker.country_code)} 
                      alt={activeSticker.sticker.country_name}
                      className="bottom-sheet-flag"
                    />
                  ) : (
                    <GlobeIcon size={18} />
                  )}
                </span>
                <span className="bottom-sheet-country">{activeSticker.sticker.country_name}</span>
                <span className="bottom-sheet-code">{activeSticker.sticker.code}</span>
              </div>
              <div className="bottom-sheet-subtitle">
                {activeSticker.sticker.sticker_type === 'logo' ? 'Escudo Oficial' : activeSticker.sticker.sticker_type === 'special' ? 'Figurinha Especial' : 'Jogador'}
              </div>
            </div>

            <div className="bottom-sheet-preview-container">
              <div className={`bottom-sheet-preview-card ${activeSticker.sticker.number === 13 || activeSticker.sticker.number === 29 || activeSticker.sticker.number === 30 ? 'horizontal' : ''} ${activeSticker.status}`}>
                <img 
                  src={getStickerImageUrl(activeSticker.sticker.code)} 
                  alt={activeSticker.sticker.code} 
                  className="bottom-sheet-preview-img"
                />
              </div>
            </div>

            <div className="bottom-sheet-actions">
              <button 
                className="action-btn action-btn-have"
                onClick={() => handleDrawerSelectStatus('have')}
              >
                <span className="action-icon"><CheckIcon size={20} /></span>
                <div className="action-text">
                  <div className="action-label">Tenho</div>
                  <div className="action-desc">Colar no álbum</div>
                </div>
              </button>

              <button 
                className="action-btn action-btn-duplicate"
                onClick={() => handleDrawerSelectStatus('duplicate')}
              >
                <span className="action-icon">2×</span>
                <div className="action-text">
                  <div className="action-label">Repetida</div>
                  <div className="action-desc">Disponibilizar para troca</div>
                </div>
              </button>

              <button 
                className="action-btn action-btn-need"
                onClick={() => handleDrawerSelectStatus('need')}
              >
                <span className="action-icon"><XIcon size={20} /></span>
                <div className="action-text">
                  <div className="action-label">Falta</div>
                  <div className="action-desc">Adicionar à lista de desejos</div>
                </div>
              </button>

              <button 
                className="action-btn action-btn-clear"
                onClick={() => handleDrawerSelectStatus('unmarked')}
              >
                <span className="action-icon">↺</span>
                <div className="action-text">
                  <div className="action-label">Limpar</div>
                  <div className="action-desc">Remover marcação</div>
                </div>
              </button>
            </div>
            
            <button 
              className="bottom-sheet-close"
              onClick={() => setActiveSticker(null)}
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* ── TOAST ────────────────────────────────────────── */}
      <div className={`toast ${toastVisible ? 'show' : ''}`} role="status">
        {toast}
      </div>

      <style>{`
        .album-root {
          padding: 0 0 20px;
        }

        /* HEADER */
        .album-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          padding: calc(var(--safe-area-inset-top, 0px) + 20px) 20px 12px;
        }

        .album-title {
          font-family: var(--font-display);
          font-size: 26px;
          letter-spacing: 1px;
          line-height: 1;
        }

        .album-subtitle {
          font-size: 11px;
          color: var(--muted);
          margin-top: 3px;
        }

        .album-pct-badge {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }

        .album-pct-num {
          font-family: var(--font-display);
          font-size: 28px;
          color: var(--verde);
          line-height: 1;
        }

        .album-pct-label {
          font-size: 10px;
          color: var(--muted);
        }

        /* STATS */
        .album-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
          padding: 0 20px 16px;
        }

        .album-stat {
          background: var(--card);
          border: 1px solid var(--borda);
          border-radius: var(--r-md);
          padding: 10px 8px;
          text-align: center;
        }

        .album-stat-num {
          display: block;
          font-family: var(--font-display);
          font-size: 22px;
          line-height: 1;
        }

        .album-stat-label {
          display: block;
          font-size: 9px;
          color: var(--muted);
          margin-top: 3px;
          letter-spacing: 0.3px;
        }

        /* PROGRESS */
        .album-progress-wrap {
          padding: 0 20px 16px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .album-progress-wrap .progress-wrap {
          flex: 1;
        }

        .album-progress-label {
          font-size: 11px;
          color: var(--muted);
          white-space: nowrap;
        }

        /* LEGENDA */
        .album-legend {
          display: flex;
          gap: 12px;
          padding: 0 20px 16px;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .album-legend::-webkit-scrollbar { display: none; }

        .album-legend-item {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 10px;
          color: var(--muted);
          white-space: nowrap;
        }

        .album-legend-dot {
          width: 24px;
          height: 24px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 9px;
          font-weight: 700;
          flex-shrink: 0;
        }

        /* BUSCA */
        .album-search-wrap {
          position: relative;
          padding: 0 20px 12px;
        }

        .album-search-icon {
          position: absolute;
          left: 32px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 14px;
          pointer-events: none;
          margin-top: -6px;
        }

        .album-search {
          width: 100%;
          background: var(--card);
          border: 1px solid var(--borda);
          border-radius: var(--r-md);
          padding: 10px 14px 10px 38px;
          color: var(--texto);
          font-family: var(--font-body);
          font-size: 13px;
          outline: none;
          transition: border-color 0.2s;
        }

        .album-search:focus { border-color: var(--verde); }
        .album-search::placeholder { color: var(--muted); }

        /* TABS */
        .album-tabs {
          display: flex;
          gap: 8px;
          padding: 0 20px 16px;
        }

        .album-tab {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 7px 14px;
          border-radius: var(--r-full);
          border: 1px solid var(--borda);
          background: var(--card);
          color: var(--muted);
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.15s;
        }

        .album-tab.active {
          background: var(--verde);
          color: #000;
          border-color: var(--verde);
        }

        .album-tab-count {
          font-size: 10px;
          opacity: 0.7;
        }

        /* GRUPOS */
        .album-groups {
          padding: 0 16px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .album-group {
          background: var(--card);
          border: 1px solid var(--borda);
          border-radius: var(--r-lg);
          overflow: hidden;
        }

        .album-group-header {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 14px;
          border-bottom: 1px solid var(--borda);
        }

        .album-group-flag { font-size: 18px; }

        .album-group-name {
          font-size: 13px;
          font-weight: 600;
          flex: 1;
        }

        .album-group-count {
          font-size: 11px;
          color: var(--muted);
        }

        /* GRID */
        .album-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 6px;
          padding: 12px;
        }

        .sticker-cell {
          aspect-ratio: 0.73;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border: 1px solid var(--borda);
          background: var(--card-2);
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }

        .sticker-cell:hover {
          border-color: rgba(255, 255, 255, 0.25);
        }

        .sticker-cell:active { opacity: 0.7; }

        .sticker-cell.saving {
          opacity: 0.5;
          pointer-events: none;
        }

        .sticker-img {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          z-index: 1;
          transition: all 0.3s ease;
        }

        .sticker-cell.unmarked .sticker-img {
          filter: grayscale(1) opacity(0.08) contrast(0.85);
        }

        .sticker-cell:not(.unmarked) .sticker-img {
          filter: none;
        }

        .sticker-shadow-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(0, 0, 0, 0.5) 0%, transparent 40%);
          z-index: 1;
          pointer-events: none;
        }

        .sticker-num {
          position: absolute;
          z-index: 2;
          font-family: var(--font-display);
          font-weight: 700;
          transition: all 0.2s;
        }

        .sticker-cell.unmarked .sticker-num {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.25);
        }

        .sticker-cell:not(.unmarked) .sticker-num {
          bottom: 4px;
          left: 4px;
          font-size: 8px;
          padding: 1px 3px;
          background: rgba(0, 0, 0, 0.65);
          color: #fff;
          border-radius: 2px;
          font-family: var(--font-body);
        }

        .sticker-badge {
          position: absolute;
          top: 4px;
          right: 4px;
          z-index: 2;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 8px;
          font-weight: 800;
          box-shadow: 0 1px 3px rgba(0,0,0,0.3);
        }

        .sticker-cell.have .sticker-badge {
          background: var(--verde);
          color: #000;
        }

        .sticker-cell.duplicate .sticker-badge {
          background: var(--ouro);
          color: #000;
        }

        .sticker-cell.need .sticker-badge {
          background: var(--vermelho);
          color: #fff;
        }

        /* EMPTY */
        .album-empty {
          text-align: center;
          padding: 48px 24px;
          color: var(--muted);
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .album-empty span { font-size: 32px; }
        .album-empty p { font-size: 14px; }

        /* EDIT MODES */
        .album-edit-mode-selector {
          padding: 0 20px 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .mode-selector-title {
          font-size: 10px;
          font-weight: 700;
          color: var(--muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .mode-selector-tabs {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--borda);
          border-radius: var(--r-md);
          padding: 3px;
          gap: 2px;
        }

        .mode-btn {
          background: transparent;
          border: none;
          color: var(--muted);
          font-size: 11px;
          font-weight: 600;
          padding: 8px 4px;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
        }

        .mode-btn span {
          font-size: 12px;
        }

        .mode-btn.active {
          background: var(--card-2);
          color: var(--texto);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        }

        .mode-btn-troca.active {
          background: var(--ouro) !important;
          color: #000 !important;
        }

        .mode-btn-tenho.active {
          background: var(--verde) !important;
          color: #000 !important;
        }

        .mode-btn-falta.active {
          background: var(--vermelho) !important;
          color: #fff !important;
        }

        /* COUNTRY FILTER CAROUSEL */
        .album-country-filter {
          display: flex;
          gap: 8px;
          padding: 0 20px 16px;
          overflow-x: auto;
          scrollbar-width: none;
          mask-image: linear-gradient(to right, black 85%, transparent 100%);
          -webkit-mask-image: linear-gradient(to right, black 85%, transparent 100%);
        }
        .album-country-filter::-webkit-scrollbar {
          display: none;
        }

        .country-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: var(--card);
          border: 1px solid var(--borda);
          border-radius: var(--r-full);
          cursor: pointer;
          transition: all 0.2s;
          flex-shrink: 0;
          color: var(--muted);
        }

        .country-badge.active {
          background: var(--verde);
          border-color: var(--verde);
          color: #000;
          transform: scale(1.05);
        }

        .country-badge-flag-img {
          width: 20px;
          height: 14px;
          border-radius: 2px;
          object-fit: cover;
        }

        .country-badge-flag-fallback {
          font-size: 14px;
        }

        .country-badge-name {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.3px;
        }

        /* Group Header Flag */
        .album-group-flag-img {
          width: 24px;
          height: 16px;
          border-radius: 3px;
          object-fit: cover;
          margin-right: 6px;
        }

        /* TICKING CELLS STATES */
        .ticked-inactive {
          background: var(--card-2);
          border: 1px solid var(--borda) !important;
          color: var(--muted) !important;
          opacity: 0.4;
        }

        .ticked {
          opacity: 1 !important;
          transform: scale(1.02);
          animation: popSticker 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        @keyframes popSticker {
          0% { transform: scale(0.9); }
          100% { transform: scale(1.02); }
        }

        .ticked-troca {
          background: var(--rep-bg) !important;
          border: 1px solid var(--rep-borda) !important;
          color: var(--ouro) !important;
          box-shadow: 0 0 10px rgba(212, 175, 55, 0.15);
        }

        .ticked-tenho {
          background: var(--tenho-bg) !important;
          border: 1px solid var(--tenho-borda) !important;
          color: var(--verde) !important;
          box-shadow: 0 0 10px rgba(0, 200, 83, 0.15);
        }

        .ticked-falta {
          background: var(--falta-bg) !important;
          border: 1px solid var(--falta-borda) !important;
          color: var(--vermelho) !important;
          box-shadow: 0 0 10px rgba(229, 57, 53, 0.15);
        }

        /* CHECKBOX VISUAL overlay */
        .sticker-checkbox {
          position: absolute;
          top: 4px;
          right: 4px;
          width: 14px;
          height: 14px;
          border-radius: 3px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(0, 0, 0, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .sticker-checkbox.checked {
          background: currentColor;
          border-color: transparent;
        }

        .checkbox-icon {
          font-size: 8px;
          font-weight: 900;
          color: #000;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .ticked-falta .checkbox-icon {
          color: #fff;
        }

        /* VIEW MODE SELECTOR */
        .album-view-mode-selector {
          display: flex;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--borda);
          border-radius: var(--r-md);
          margin: 0 20px 16px;
          padding: 3px;
          gap: 4px;
        }

        .view-mode-btn {
          flex: 1;
          background: transparent;
          border: none;
          color: var(--muted);
          font-size: 12px;
          font-weight: 600;
          padding: 8px 12px;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }

        .view-mode-btn.active {
          background: var(--card-2);
          color: var(--texto);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }

        /* COUNTRIES GRID */
        .countries-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
          padding: 0 20px 24px;
        }

        .country-card {
          background: var(--card);
          border: 1px solid var(--borda);
          border-radius: var(--r-lg);
          padding: 16px;
          text-align: left;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          flex-direction: column;
          gap: 10px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .country-card:hover {
          border-color: var(--verde);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 200, 83, 0.08);
        }

        .country-card:active {
          transform: translateY(0);
        }

        .country-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
        }

        .country-card-flag {
          width: 32px;
          height: 22px;
          border-radius: 3px;
          object-fit: cover;
          box-shadow: 0 1px 3px rgba(0,0,0,0.2);
        }

        .country-card-flag-fallback {
          font-size: 24px;
        }

        .country-card-code {
          font-family: var(--font-display);
          font-size: 14px;
          color: var(--muted);
          letter-spacing: 0.5px;
        }

        .country-card-name {
          font-size: 14px;
          font-weight: 700;
          color: var(--texto);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .country-card-progress {
          display: flex;
          justify-content: space-between;
          font-size: 11px;
          color: var(--muted);
          margin-top: 2px;
        }

        .country-card-pct {
          color: var(--verde);
          font-weight: 700;
        }

        .country-card-progress-bar {
          width: 100%;
          height: 4px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 2px;
          overflow: hidden;
        }

        .country-card-progress-fill {
          height: 100%;
          background: var(--verde);
          border-radius: 2px;
          transition: width 0.3s ease;
        }

        /* ACTIVE COUNTRY VIEW */
        .active-country-view {
          padding: 0;
        }

        .active-group {
          border: none !important;
          background: transparent !important;
        }

        .active-country-header {
          background: var(--card);
          border: 1px solid var(--borda);
          border-radius: var(--r-lg);
          padding: 16px;
          margin: calc(var(--safe-area-inset-top, 0px) + 16px) 16px 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .active-country-info {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .active-country-flag {
          width: 48px;
          height: 32px;
          border-radius: 4px;
          object-fit: cover;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        }

        .active-country-flag-fallback {
          font-size: 36px;
        }

        .active-country-title {
          font-size: 18px;
          font-weight: 800;
          color: var(--texto);
          line-height: 1.2;
        }

        .active-country-stats {
          font-size: 12px;
          color: var(--muted);
          margin-top: 2px;
        }

        .active-country-progress-bar {
          width: 100%;
          height: 6px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 3px;
          overflow: hidden;
        }

        .active-country-progress-fill {
          height: 100%;
          background: var(--verde);
          border-radius: 3px;
          transition: width 0.3s ease;
        }

        /* WIZARD NAVIGATION BAR */
        .wizard-nav-bar {
          display: flex;
          gap: 12px;
          padding: 20px 16px 8px;
          margin-top: 16px;
          border-top: 1px solid var(--borda);
        }

        .wizard-btn {
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 14px 20px;
          border-radius: var(--r-md);
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
          outline: none;
        }

        .wizard-btn-back {
          background: var(--card-2);
          color: var(--texto);
          border: 1px solid var(--borda);
          flex: 0 0 110px;
        }

        .wizard-btn-back:hover {
          background: rgba(255,255,255,0.08);
        }

        .wizard-btn-next {
          background: var(--verde);
          color: #000;
          box-shadow: 0 4px 12px rgba(0, 200, 83, 0.2);
        }

        .wizard-btn-next:hover {
          background: #00e676;
          transform: translateY(-1px);
        }

        .wizard-btn-finish {
          background: var(--ouro);
          color: #000;
          box-shadow: 0 4px 12px rgba(212, 175, 55, 0.25);
        }

        .wizard-btn-finish:hover {
          background: #ffd700;
          transform: translateY(-1px);
        }

        .wizard-btn:active {
          transform: translateY(0);
        }

        /* FIGURINHAS HORIZONTAIS */
        .sticker-cell.horizontal {
          aspect-ratio: 1.37;
          grid-column: span 2;
        }

        /* BOTTOM SHEET */
        .bottom-sheet-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.75);
          backdrop-filter: blur(8px);
          z-index: 999;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          animation: fadeInOverlay 0.25s ease-out;
        }

        @keyframes fadeInOverlay {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .bottom-sheet {
          width: 100%;
          max-width: 480px;
          background: var(--card);
          border-top: 1px solid var(--borda);
          border-radius: var(--r-xl) var(--r-xl) 0 0;
          padding: 16px 20px 40px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          animation: slideUpSheet 0.3s var(--ease-spring);
        }

        @keyframes slideUpSheet {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }

        .bottom-sheet-handle {
          width: 36px;
          height: 4px;
          background: var(--borda);
          border-radius: 2px;
          margin: 0 auto;
        }

        .bottom-sheet-header {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .bottom-sheet-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .bottom-sheet-flag-img {
          width: 24px;
          height: 16px;
          border-radius: 2px;
          object-fit: cover;
          display: inline-flex;
        }

        .bottom-sheet-flag {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 2px;
        }

        .bottom-sheet-country {
          font-size: 16px;
          font-weight: 700;
          color: var(--texto);
        }

        .bottom-sheet-code {
          font-family: var(--font-display);
          font-size: 18px;
          color: var(--verde);
          margin-left: auto;
        }

        .bottom-sheet-subtitle {
          font-size: 12px;
          color: var(--muted);
        }

        /* Preview Card */
        .bottom-sheet-preview-container {
          display: flex;
          justify-content: center;
          padding: 12px 0;
        }

        .bottom-sheet-preview-card {
          width: 150px;
          aspect-ratio: 0.73;
          border-radius: var(--r-md);
          border: 1px solid var(--borda);
          overflow: hidden;
          background: var(--card-2);
          position: relative;
          box-shadow: 0 8px 24px rgba(0,0,0,0.4);
          transition: all 0.3s;
        }

        .bottom-sheet-preview-card.horizontal {
          width: 220px;
          aspect-ratio: 1.37;
        }

        .bottom-sheet-preview-card.have {
          border-color: var(--tenho-borda);
          box-shadow: 0 8px 24px rgba(0, 200, 83, 0.2);
        }

        .bottom-sheet-preview-card.duplicate {
          border-color: var(--rep-borda);
          box-shadow: 0 8px 24px rgba(255, 215, 0, 0.2);
        }

        .bottom-sheet-preview-card.need {
          border-color: var(--falta-borda);
          box-shadow: 0 8px 24px rgba(255, 70, 70, 0.2);
        }

        .bottom-sheet-preview-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        /* Actions */
        .bottom-sheet-actions {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }

        .action-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          border-radius: var(--r-md);
          border: 1px solid var(--borda);
          background: var(--card-2);
          color: var(--texto);
          text-align: left;
          cursor: pointer;
          transition: all 0.2s;
        }

        .action-btn:hover {
          background: rgba(255,255,255,0.03);
          border-color: var(--texto-2);
        }

        .action-icon {
          font-size: 18px;
          font-weight: 700;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .action-btn-have .action-icon {
          background: rgba(0, 200, 83, 0.1);
          color: var(--verde);
        }

        .action-btn-duplicate .action-icon {
          background: rgba(255, 215, 0, 0.1);
          color: var(--ouro);
        }

        .action-btn-need .action-icon {
          background: rgba(255, 70, 70, 0.1);
          color: var(--vermelho);
        }

        .action-btn-clear .action-icon {
          background: rgba(255, 255, 255, 0.1);
          color: var(--texto-2);
        }

        .action-text {
          display: flex;
          flex-direction: column;
        }

        .action-label {
          font-size: 13px;
          font-weight: 700;
        }

        .action-desc {
          font-size: 10px;
          color: var(--muted);
        }

        .bottom-sheet-close {
          background: transparent;
          border: none;
          color: var(--muted);
          font-size: 12px;
          font-weight: 600;
          padding: 8px;
          cursor: pointer;
          text-align: center;
          margin-top: 8px;
          transition: color 0.2s;
        }

        .bottom-sheet-close:hover {
          color: var(--texto);
        }
      `}</style>
    </div>
  )
}
