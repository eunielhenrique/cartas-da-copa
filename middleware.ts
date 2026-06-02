import { updateSession } from '@/lib/supabase/middleware'
import { type NextRequest, NextResponse } from 'next/server'

// Rotas públicas — não precisam de auth
const PUBLIC_PATHS = ['/', '/login', '/callback']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Se tentar acessar a raiz ou o login, vai direto pro app (/album)
  if (pathname === '/' || pathname === '/login') {
    const url = request.nextUrl.clone()
    url.pathname = '/album'
    return NextResponse.redirect(url)
  }

  // Deixa rotas públicas passarem sem checar Supabase
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return NextResponse.next()
  }

  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Aplica middleware em todas as rotas exceto:
     * - Arquivos estáticos do Next.js
     * - Arquivos de imagem/fonte/svg
     * - API routes internas do Next.js
     */
    '/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)',
  ],
}
