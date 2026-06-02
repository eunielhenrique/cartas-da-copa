import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { DiscoverClient } from '@/components/discover/DiscoverClient'
import { getMockProfile } from '@/lib/supabase/mockDb'

export const metadata: Metadata = {
  title: 'Descobrir — StickTrack',
  description: 'Descubra colecionadores com figurinhas para trocar perto de você. Estilo Tinder para figurinhas da Copa 2026.',
}

export default async function DiscoverPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  let lat: number | null = null
  let lng: number | null = null
  let geo_radius_km = 50

  try {
    // Carregar localização salva no perfil
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: profile, error } = await (supabase as any)
      .from('profiles')
      .select('lat, lng, geo_radius_km')
      .eq('id', user.id)
      .single()

    if (error || !profile) {
      const mockProf = getMockProfile()
      lat = mockProf.lat
      lng = mockProf.lng
      geo_radius_km = mockProf.geo_radius_km
    } else {
      lat = profile.lat
      lng = profile.lng
      geo_radius_km = profile.geo_radius_km ?? 50
    }
  } catch (err) {
    console.warn('[discover/page] Database error, using mock profile:', err)
    const mockProf = getMockProfile()
    lat = mockProf.lat
    lng = mockProf.lng
    geo_radius_km = mockProf.geo_radius_km
  }

  return (
    <DiscoverClient
      initialLat={lat}
      initialLng={lng}
      initialRadius={geo_radius_km}
    />
  )
}

