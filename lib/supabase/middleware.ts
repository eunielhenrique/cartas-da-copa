import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const MOCK_USER = {
  id: '99999999-9999-9999-9999-999999999999',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'eunielhenrique@gmail.com',
  email_confirmed_at: new Date().toISOString(),
  phone: '',
  confirmed_at: new Date().toISOString(),
  last_sign_in_at: new Date().toISOString(),
  app_metadata: { provider: 'email', providers: ['email'] },
  user_metadata: { full_name: 'Niel Henrique', username: 'eunielhenrique' },
  identities: [],
  created_at: '2026-05-22T00:00:00Z',
  updated_at: '2026-05-22T00:00:00Z',
}

const MOCK_SESSION = {
  access_token: 'mock-access-token',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  refresh_token: 'mock-refresh-token',
  user: MOCK_USER,
}

const mockAuth = {
  getUser: async () => ({ data: { user: MOCK_USER }, error: null }),
  getSession: async () => ({ data: { session: MOCK_SESSION }, error: null }),
  signOut: async () => ({ error: null }),
  signInWithOtp: async () => ({ data: { user: MOCK_USER, session: MOCK_SESSION }, error: null }),
  onAuthStateChange: (callback: any) => {
    return { data: { subscription: { unsubscribe: () => {} } } }
  }
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const rawClient = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const supabase = new Proxy(rawClient, {
    get(target, prop, receiver) {
      if (prop === 'auth') {
        return mockAuth
      }
      return Reflect.get(target, prop, receiver)
    }
  })

  // Atualiza sessão (não remover!)
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Rotas protegidas
  const isAppRoute = request.nextUrl.pathname.startsWith('/album') ||
    request.nextUrl.pathname.startsWith('/matches') ||
    request.nextUrl.pathname.startsWith('/chat') ||
    request.nextUrl.pathname.startsWith('/settings') ||
    request.nextUrl.pathname.startsWith('/discover') ||
    request.nextUrl.pathname.startsWith('/profile')

  if (!user && isAppRoute) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
