import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database'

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
    if (callback) {
      callback('SIGNED_IN', MOCK_SESSION)
    }
    return { data: { subscription: { unsubscribe: () => {} } } }
  }
}

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const isPlaceholder = supabaseUrl.includes('fetendaqmueqggiqozqh')

  const customFetch = async (url: RequestInfo | URL, options?: RequestInit) => {
    if (isPlaceholder) {
      throw new Error('Supabase project URL is the default offline placeholder.')
    }
    const controller = new AbortController()
    const id = setTimeout(() => controller.abort(), 2000)
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      })
      clearTimeout(id)
      return response
    } catch (error) {
      clearTimeout(id)
      throw error
    }
  }

  const client = createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        fetch: customFetch
      }
    }
  )

  return new Proxy(client, {
    get(target, prop, receiver) {
      if (prop === 'auth') {
        return mockAuth
      }
      return Reflect.get(target, prop, receiver)
    }
  })
}
