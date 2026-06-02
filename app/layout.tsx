import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'StickTrack — Trocas de Figurinhas da Copa 2026',
  description: 'A plataforma inteligente de trocas de figurinhas da Copa do Mundo 2026. Match automático, chat privado, perfil público.',
  keywords: 'figurinhas, copa do mundo, 2026, trocas, álbum, match',
  openGraph: {
    title: 'StickTrack — Copa 2026',
    description: 'Troque figurinhas de forma inteligente. Match automático com quem tem o que você precisa.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#07090F',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
