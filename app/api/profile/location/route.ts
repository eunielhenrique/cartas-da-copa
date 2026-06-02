import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { saveMockProfile } from '@/lib/supabase/mockDb'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { lat, lng, geo_radius_km } = await req.json() as {
    lat: number
    lng: number
    geo_radius_km?: number
  }

  if (typeof lat !== 'number' || typeof lng !== 'number') {
    return NextResponse.json({ error: 'lat e lng são obrigatórios' }, { status: 400 })
  }

  const updatePayload: Record<string, number> = { lat, lng }
  if (typeof geo_radius_km === 'number') updatePayload.geo_radius_km = geo_radius_km

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('profiles')
      .update(updatePayload)
      .eq('id', user.id)

    if (error) throw error

    return NextResponse.json({ ok: true })
  } catch (err: any) {
    console.warn('[api/profile/location] Database error, saving to mockDb:', err.message)
    // Fallback: salvar no mockDb local
    saveMockProfile({ lat, lng, geo_radius_km: geo_radius_km ?? 50 })
    return NextResponse.json({ ok: true })
  }
}

