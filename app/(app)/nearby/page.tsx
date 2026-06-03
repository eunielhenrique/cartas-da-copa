import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { NearbyClient } from '@/components/nearby/NearbyClient'
import { getMockProfile } from '@/lib/supabase/mockDb'

export const metadata: Metadata = {
  title: 'Por Perto — StickTrack',
  description: 'Visualize colecionadores próximos no mapa interativo e encontre as figurinhas que você precisa.',
}

export default async function NearbyPage() {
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
    console.warn('[nearby/page] Database error, using mock profile:', err)
    const mockProf = getMockProfile()
    lat = mockProf.lat
    lng = mockProf.lng
    geo_radius_km = mockProf.geo_radius_km
  }

  return (
    <NearbyClient
      initialLat={lat}
      initialLng={lng}
      initialRadius={geo_radius_km}
    />
  )
}
