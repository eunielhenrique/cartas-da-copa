import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { ZapIcon, FrownIcon, TrophyIcon, BuildingIcon, HomeIcon, CityIcon, GlobeIcon, CheckIcon, XIcon } from '@/components/ui/Icons'

export const metadata: Metadata = {
  title: 'StickTrack — Trocas Inteligentes de Figurinhas | Copa 2026',
  description:
    'Marque seu álbum, receba matches automáticos e troque figurinhas com quem tem o que você precisa. A plataforma oficial para fãs da Copa do Mundo 2026.',
}

export default function HomePage() {
  return (
    <main className="home-root">

      {/* ── HEADER ── */}
      <header className="home-header">
        <div className="home-logo">
          <span className="home-logo-stick">Stick</span>
          <span className="home-logo-track">Track</span>
        </div>
        <Link href="/login" className="btn btn-sm btn-secondary">
          Entrar
        </Link>
      </header>

      {/* ── HERO ── */}
      <section className="hero">

        {/* Glow de fundo */}
        <div className="hero-glow" aria-hidden="true" />

        {/* Badge Copa */}
        <div className="hero-badge">
          <Image
            src="/fifa-2026.svg"
            alt="FIFA World Cup 2026"
            width={32}
            height={50}
            style={{ filter: 'invert(1)', opacity: 0.9 }}
            priority
          />
          <span>Copa do Mundo 2026</span>
        </div>

        <h1 className="hero-title">
          Chega de cruzar<br />
          <span className="hero-title-highlight">na cabeça.</span>
        </h1>

        <p className="hero-subtitle">
          Marque seu álbum, receba matches automáticos
          e troque figurinhas só com quem tem o que você precisa.
        </p>

        <Link href="/login" className="btn btn-primary btn-lg hero-cta" id="hero-cta-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <ZapIcon size={20} /> Começar agora — é grátis
        </Link>

        {/* Stat pills */}
        <div className="hero-stats">
          <div className="hero-stat">
            <span className="hero-stat-num">960</span>
            <span className="hero-stat-label">figurinhas</span>
          </div>
          <div className="hero-stat-divider" />
          <div className="hero-stat">
            <span className="hero-stat-num">48</span>
            <span className="hero-stat-label">seleções</span>
          </div>
          <div className="hero-stat-divider" />
          <div className="hero-stat">
            <span className="hero-stat-num">∞</span>
            <span className="hero-stat-label">matches</span>
          </div>
        </div>
      </section>

      {/* ── COMPARAÇÃO ── */}
      <section className="compare-section">
        <h2 className="compare-title">O que o StickTrack substitui</h2>

        <div className="compare-grid">
          {/* Antes */}
          <div className="compare-card compare-before">
            <div className="compare-card-header">
              <span className="compare-card-icon" style={{ display: 'inline-flex', alignItems: 'center' }}><FrownIcon size={18} /></span>
              <span className="compare-card-label">Hoje (WhatsApp)</span>
            </div>
            <ul className="compare-list">
              <li><XIcon size={12} style={{ flexShrink: 0, marginTop: '2px' }} /> <span>Digita lista manualmente</span></li>
              <li><XIcon size={12} style={{ flexShrink: 0, marginTop: '2px' }} /> <span>Marca figurinha por figurinha no álbum</span></li>
              <li><XIcon size={12} style={{ flexShrink: 0, marginTop: '2px' }} /> <span>Cruza na cabeça quem tem o que falta</span></li>
              <li><XIcon size={12} style={{ flexShrink: 0, marginTop: '2px' }} /> <span>Chama todo mundo no grupo</span></li>
              <li><XIcon size={12} style={{ flexShrink: 0, marginTop: '2px' }} /> <span>PDF com lista de repetidas</span></li>
              <li><XIcon size={12} style={{ flexShrink: 0, marginTop: '2px' }} /> <span>Combina troca no grupo todo</span></li>
            </ul>
          </div>

          {/* Depois */}
          <div className="compare-card compare-after">
            <div className="compare-card-header">
              <span className="compare-card-icon" style={{ display: 'inline-flex', alignItems: 'center' }}><ZapIcon size={18} /></span>
              <span className="compare-card-label">StickTrack</span>
            </div>
            <ul className="compare-list">
              <li><CheckIcon size={12} style={{ flexShrink: 0, marginTop: '2px' }} /> <span>Marca figurinha por figurinha no app</span></li>
              <li><CheckIcon size={12} style={{ flexShrink: 0, marginTop: '2px' }} /> <span>Sistema faz o match automático</span></li>
              <li><CheckIcon size={12} style={{ flexShrink: 0, marginTop: '2px' }} /> <span>Notifica só quem tem o que você precisa</span></li>
              <li><CheckIcon size={12} style={{ flexShrink: 0, marginTop: '2px' }} /> <span>Perfil público com repetidas e faltas</span></li>
              <li><CheckIcon size={12} style={{ flexShrink: 0, marginTop: '2px' }} /> <span>Chat privado entre os dois</span></li>
              <li><CheckIcon size={12} style={{ flexShrink: 0, marginTop: '2px' }} /> <span>Escala de condomínio até o estado</span></li>
            </ul>
          </div>
        </div>
      </section>

      {/* ── COMO FUNCIONA ── */}
      <section className="how-section">
        <h2 className="how-title">Como funciona</h2>

        <div className="steps">
          <div className="step">
            <div className="step-num">1</div>
            <div>
              <div className="step-name">Marque seu álbum</div>
              <div className="step-desc">Tenho · Repetida · Falta — figurinha por figurinha</div>
            </div>
          </div>
          <div className="step-connector" />
          <div className="step">
            <div className="step-num">2</div>
            <div>
              <div className="step-name">Receba matches</div>
              <div className="step-desc">O sistema cruza seu álbum com todos da sua região</div>
            </div>
          </div>
          <div className="step-connector" />
          <div className="step">
            <div className="step-num">3</div>
            <div>
              <div className="step-name">Combine a troca</div>
              <div className="step-desc">Chat privado direto com quem tem o que você precisa</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── ESCALA ── */}
      <section className="scale-section">
        <div className="scale-card">
          <div className="scale-quote">
            &ldquo;Seu condomínio tem 20 pessoas num grupo.<br />
            Imagina isso escalado por bairro, cidade, estado.&rdquo;
          </div>
          <div className="scale-levels">
            <span className="scale-level" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <BuildingIcon size={14} /> Condomínio
            </span>
            <span className="scale-arrow">→</span>
            <span className="scale-level" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <HomeIcon size={14} /> Bairro
            </span>
            <span className="scale-arrow">→</span>
            <span className="scale-level" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <CityIcon size={14} /> Cidade
            </span>
            <span className="scale-arrow">→</span>
            <span className="scale-level" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <GlobeIcon size={14} /> Estado
            </span>
          </div>
        </div>
      </section>

      {/* ── CTA FINAL ── */}
      <section className="final-cta">
        {/* Logo grande da FIFA */}
        <div className="final-fifa-logo">
          <Image
            src="/fifa-2026.svg"
            alt="FIFA World Cup 2026"
            width={80}
            height={124}
            style={{ filter: 'invert(1)', opacity: 0.15 }}
          />
        </div>

        <h2 className="final-title">Pronto pra completar seu álbum?</h2>
        <p className="final-sub">Gratuito. Sem senha. Só figurinhas.</p>
        <Link href="/login" className="btn btn-ouro btn-lg" id="final-cta-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <TrophyIcon size={20} /> Entrar com Magic Link
        </Link>
      </section>

      {/* ── FOOTER ── */}
      <footer className="home-footer">
        <div className="home-logo" style={{ fontSize: 18 }}>
          <span className="home-logo-stick">Stick</span>
          <span className="home-logo-track">Track</span>
        </div>
        <div className="footer-fifa">
          <Image
            src="/fifa-2026.svg"
            alt="FIFA World Cup 2026"
            width={20}
            height={31}
            style={{ filter: 'invert(1)', opacity: 0.4 }}
          />
          <span>Copa do Mundo 2026</span>
        </div>
        <p className="footer-copy">
          Fan project — não afiliado à FIFA
        </p>
      </footer>

      <style>{`
        .home-root {
          min-height: 100vh;
          background: var(--fundo);
          overflow-x: hidden;
        }

        /* HEADER */
        .home-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 18px 24px;
          border-bottom: 1px solid var(--borda);
          background: rgba(5,2,10,0.9);
          backdrop-filter: blur(12px);
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .home-logo {
          font-family: var(--font-display);
          font-size: 26px;
          letter-spacing: 2px;
        }
        .home-logo-stick { color: var(--texto); }
        .home-logo-track { color: var(--verde); }

        /* HERO */
        .hero {
          position: relative;
          padding: 56px 24px 48px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          overflow: hidden;
        }

        .hero-glow {
          position: absolute;
          top: -120px;
          left: 50%;
          transform: translateX(-50%);
          width: 500px;
          height: 500px;
          background: 
            radial-gradient(circle at 30% 30%, rgba(229, 0, 125, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 70% 60%, rgba(0, 240, 255, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 50% 40%, rgba(204, 255, 0, 0.12) 0%, transparent 60%);
          pointer-events: none;
          z-index: 0;
          filter: blur(40px);
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: var(--card);
          border: 1px solid var(--borda);
          border-radius: var(--r-full);
          padding: 8px 16px;
          font-size: 12px;
          font-weight: 600;
          color: var(--texto-2);
          letter-spacing: 0.5px;
          margin-bottom: 28px;
          position: relative;
          z-index: 1;
        }

        .hero-title {
          font-family: var(--font-display);
          font-size: clamp(42px, 10vw, 64px);
          line-height: 1.05;
          letter-spacing: 1px;
          margin-bottom: 20px;
          position: relative;
          z-index: 1;
        }

        .hero-title-highlight {
          background: linear-gradient(90deg, var(--verde), var(--ouro));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero-subtitle {
          font-size: 15px;
          color: var(--texto-2);
          line-height: 1.6;
          max-width: 340px;
          margin-bottom: 32px;
          position: relative;
          z-index: 1;
        }

        .hero-cta {
          margin-bottom: 36px;
          position: relative;
          z-index: 1;
          box-shadow: 0 0 32px rgba(0,200,83,0.3);
        }

        .hero-stats {
          display: flex;
          align-items: center;
          gap: 20px;
          position: relative;
          z-index: 1;
        }

        .hero-stat { text-align: center; }
        .hero-stat-num {
          display: block;
          font-family: var(--font-display);
          font-size: 28px;
          color: var(--ouro);
          line-height: 1;
        }
        .hero-stat-label {
          font-size: 10px;
          color: var(--muted);
          letter-spacing: 0.5px;
          margin-top: 2px;
          display: block;
        }
        .hero-stat-divider {
          width: 1px;
          height: 32px;
          background: var(--borda);
        }

        /* COMPARE */
        .compare-section {
          padding: 48px 24px;
        }

        .compare-title {
          font-family: var(--font-display);
          font-size: 22px;
          letter-spacing: 1px;
          text-align: center;
          margin-bottom: 24px;
          color: var(--texto);
        }

        .compare-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .compare-card {
          border-radius: var(--r-lg);
          padding: 18px 16px;
          border: 1.5px solid var(--borda);
        }

        .compare-before { background: rgba(229,57,53,0.04); border-color: rgba(229,57,53,0.2); }
        .compare-after  { background: rgba(0,200,83,0.04);  border-color: rgba(0,200,83,0.25); }

        .compare-card-header {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 14px;
        }

        .compare-card-icon { font-size: 16px; }

        .compare-card-label {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.5px;
          color: var(--muted);
          text-transform: uppercase;
        }

        .compare-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .compare-list li {
          display: flex;
          align-items: flex-start;
          gap: 6px;
          font-size: 11px;
          line-height: 1.4;
        }

        .compare-before .compare-list li { color: #EF5350; }
        .compare-before .compare-list li svg { color: #EF5350; }
        .compare-after  .compare-list li { color: var(--verde); }
        .compare-after  .compare-list li svg { color: var(--verde); }

        /* HOW */
        .how-section {
          padding: 48px 24px;
          background: var(--card);
          border-top: 1px solid var(--borda);
          border-bottom: 1px solid var(--borda);
        }

        .how-title {
          font-family: var(--font-display);
          font-size: 22px;
          letter-spacing: 1px;
          text-align: center;
          margin-bottom: 28px;
        }

        .steps {
          display: flex;
          flex-direction: column;
          gap: 0;
          max-width: 320px;
          margin: 0 auto;
        }

        .step {
          display: flex;
          align-items: flex-start;
          gap: 16px;
        }

        .step-num {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: var(--verde);
          color: #000;
          font-weight: 700;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .step-name {
          font-weight: 600;
          font-size: 15px;
          margin-bottom: 4px;
        }

        .step-desc {
          font-size: 13px;
          color: var(--muted);
          line-height: 1.5;
        }

        .step-connector {
          width: 2px;
          height: 28px;
          background: var(--borda);
          margin-left: 17px;
        }

        /* SCALE */
        .scale-section { padding: 48px 24px; }

        .scale-card {
          background: var(--card);
          border: 1px solid var(--borda);
          border-radius: var(--r-xl);
          padding: 28px 24px;
          text-align: center;
        }

        .scale-quote {
          font-size: 15px;
          color: var(--texto-2);
          line-height: 1.7;
          margin-bottom: 24px;
          font-style: italic;
        }

        .scale-levels {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .scale-level {
          font-size: 12px;
          font-weight: 600;
          background: var(--card-2);
          border: 1px solid var(--borda);
          border-radius: var(--r-full);
          padding: 6px 12px;
        }

        .scale-arrow {
          color: var(--muted);
          font-size: 12px;
        }

        /* FINAL CTA */
        .final-cta {
          padding: 64px 24px 56px;
          text-align: center;
          position: relative;
          overflow: hidden;
        }

        .final-cta::before {
          content: "";
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 50% 50%, rgba(126, 46, 191, 0.15) 0%, transparent 60%);
          pointer-events: none;
          z-index: 0;
        }

        .final-fifa-logo {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          pointer-events: none;
          z-index: 0;
        }

        .final-title {
          font-family: var(--font-display);
          font-size: 30px;
          letter-spacing: 1px;
          margin-bottom: 12px;
          position: relative;
          z-index: 1;
        }

        .final-sub {
          color: var(--muted);
          font-size: 14px;
          margin-bottom: 28px;
          position: relative;
          z-index: 1;
        }

        .final-cta .btn {
          position: relative;
          z-index: 1;
          box-shadow: 0 0 40px rgba(204, 255, 0, 0.35);
        }

        /* FOOTER */
        .home-footer {
          padding: 24px;
          border-top: 1px solid var(--borda);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          text-align: center;
        }

        .footer-fifa {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--muted);
          font-size: 11px;
        }

        .footer-copy {
          font-size: 10px;
          color: var(--muted);
          opacity: 0.6;
        }
      `}</style>
    </main>
  )
}
