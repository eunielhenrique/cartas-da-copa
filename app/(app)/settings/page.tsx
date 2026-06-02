import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { SettingsClient } from '@/components/discover/SettingsClient'

export const metadata: Metadata = {
  title: 'Configurações — StickTrack',
  description: 'Configure sua localização e preferências de descoberta de figurinhas.',
}

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: profile } = await (supabase as any)
    .from('profiles')
    .select('lat, lng, geo_radius_km')
    .eq('id', user.id)
    .single()

  return (
    <SettingsClient
      initialRadius={profile?.geo_radius_km ?? 50}
      hasLocation={profile?.lat != null && profile?.lng != null}
    />
  )
}
