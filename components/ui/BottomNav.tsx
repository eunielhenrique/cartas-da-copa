'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookIcon, CardsIcon, MapPinIcon, MessageIcon, UserIcon } from '@/components/ui/Icons'

const NAV_ITEMS = [
  { href: '/album',    icon: BookIcon, label: 'Álbum',    special: false },
  { href: '/discover', icon: CardsIcon, label: 'Descobrir', special: true  },
  { href: '/nearby',   icon: MapPinIcon, label: 'Por Perto', special: false },
  { href: '/chat',     icon: MessageIcon, label: 'Chat',     special: false },
  { href: '/profile',  icon: UserIcon, label: 'Perfil',   special: false },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="bottom-nav" role="navigation" aria-label="Navegação principal">
      {NAV_ITEMS.map((item) => {
        const isActive = pathname.startsWith(item.href)
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            id={`nav-${item.label.toLowerCase()}`}
            className={`bottom-nav-item ${isActive ? 'active' : ''} ${item.special ? 'special' : ''}`}
            aria-current={isActive ? 'page' : undefined}
          >
            <span className="bottom-nav-icon">
              <Icon size={22} />
            </span>
          </Link>
        )
      })}

      <style>{`
        .bottom-nav {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          height: 68px;
          background: rgba(15, 8, 28, 0.96) !important;
          backdrop-filter: blur(20px);
          border-top: 1px solid var(--borda);
          display: flex;
          align-items: center;
          justify-content: space-around;
          z-index: 200;
          padding: 0 16px;
          padding-bottom: env(safe-area-inset-bottom);
        }

        .bottom-nav-item {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 52px;
          height: 38px;
          border-radius: 99px;
          color: var(--texto-2);
          text-decoration: none;
          transition: all 0.25s cubic-bezier(0.25, 1, 0.5, 1);
        }

        .bottom-nav-item:hover {
          color: var(--texto);
        }

        .bottom-nav-item.active {
          background: var(--verde) !important;
          color: #000 !important;
          box-shadow: 0 4px 16px rgba(204, 255, 0, 0.3);
        }

        .bottom-nav-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
        }

        .bottom-nav-item.special:not(.active) .bottom-nav-icon {
          color: var(--verde);
          filter: drop-shadow(0 0 4px rgba(204, 255, 0, 0.5));
          animation: specialBounce 2.5s ease-in-out infinite;
        }

        @keyframes specialBounce {
          0%, 100% { transform: translateY(-1px) rotate(-3deg); }
          50%       { transform: translateY(1px) rotate(3deg); }
        }
      `}</style>
    </nav>
  )
}
