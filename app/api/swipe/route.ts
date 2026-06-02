import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { target_user_id, action } = body as {
    target_user_id: string
    action: 'like' | 'skip'
  }

  if (!target_user_id || !['like', 'skip'].includes(action)) {
    return NextResponse.json({ error: 'Parâmetros inválidos' }, { status: 400 })
  }

  // Intercepta swipes em mock users
  if (target_user_id.startsWith('mock-user-')) {
    const swipesCookie = req.cookies.get('sticktrack_swipes')?.value ?? ''
    const swipedList = swipesCookie.split(',').filter(Boolean)
    if (!swipedList.includes(target_user_id)) {
      swipedList.push(target_user_id)
    }
    const updatedSwipes = swipedList.join(',')

    const likesCookie = req.cookies.get('sticktrack_likes')?.value ?? ''
    const likesList = likesCookie.split(',').filter(Boolean)
    if (action === 'like' && !likesList.includes(target_user_id)) {
      likesList.push(target_user_id)
    }
    const updatedLikes = likesList.join(',')

    const response = NextResponse.json({
      action,
      matched: action === 'like',
      chat_url: action === 'like' ? `/chat?with=${target_user_id}` : null,
    })

    // Gravar no cookie de swipes
    response.cookies.set({
      name: 'sticktrack_swipes',
      value: updatedSwipes,
      path: '/',
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 30, // 30 dias
    })

    // Gravar no cookie de likes se for like
    if (action === 'like') {
      response.cookies.set({
        name: 'sticktrack_likes',
        value: updatedLikes,
        path: '/',
        httpOnly: true,
        maxAge: 60 * 60 * 24 * 30,
      })
    }

    return response
  }

  let matched = false
  let chat_url = null

  // Fluxo normal com Supabase (com fallback em cookie se der erro de tabela ausente)
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: swipeError } = await (supabase as any)
      .from('swipes')
      .upsert({
        swiper_id: user.id,
        swiped_id: target_user_id,
        action,
      }, { onConflict: 'swiper_id,swiped_id' })

    if (swipeError) {
      console.warn('[swipe] DB error, falling back to cookie:', swipeError.message)
      throw new Error(swipeError.message)
    }

    if (action === 'like') {
      const [userA, userB] = [user.id, target_user_id].sort()

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: existing } = await (supabase as any)
        .from('conversations')
        .select('id')
        .eq('user_a_id', userA)
        .eq('user_b_id', userB)
        .maybeSingle()

      let conversationId = existing?.id

      if (!conversationId) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: created, error: convError } = await (supabase as any)
          .from('conversations')
          .insert({ user_a_id: userA, user_b_id: userB })
          .select('id')
          .single()

        if (convError) {
          console.warn('[swipe] DB conv error:', convError.message)
          throw new Error(convError.message)
        }
        conversationId = created?.id
      }
      matched = true
      chat_url = `/chat?with=${target_user_id}`
    }
  } catch (err: any) {
    console.warn('[swipe] DB exception, falling back to cookie logic:', err.message)
    
    // Cookie fallback
    const swipesCookie = req.cookies.get('sticktrack_swipes')?.value ?? ''
    const swipedList = swipesCookie.split(',').filter(Boolean)
    if (!swipedList.includes(target_user_id)) {
      swipedList.push(target_user_id)
    }
    const updatedSwipes = swipedList.join(',')

    const likesCookie = req.cookies.get('sticktrack_likes')?.value ?? ''
    const likesList = likesCookie.split(',').filter(Boolean)
    if (action === 'like' && !likesList.includes(target_user_id)) {
      likesList.push(target_user_id)
    }
    const updatedLikes = likesList.join(',')

    const response = NextResponse.json({
      action,
      matched: action === 'like',
      chat_url: action === 'like' ? `/chat?with=${target_user_id}` : null,
    })

    response.cookies.set({
      name: 'sticktrack_swipes',
      value: updatedSwipes,
      path: '/',
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 30,
    })

    if (action === 'like') {
      response.cookies.set({
        name: 'sticktrack_likes',
        value: updatedLikes,
        path: '/',
        httpOnly: true,
        maxAge: 60 * 60 * 24 * 30,
      })
    }

    return response
  }

  return NextResponse.json({ action, matched, chat_url })
}

export async function DELETE(req: NextRequest) {
  const response = NextResponse.json({ success: true, message: 'Swipes e likes limpos com sucesso' })
  
  response.cookies.set({
    name: 'sticktrack_swipes',
    value: '',
    path: '/',
    httpOnly: true,
    maxAge: 0,
  })
  
  response.cookies.set({
    name: 'sticktrack_likes',
    value: '',
    path: '/',
    httpOnly: true,
    maxAge: 0,
  })
  
  return response
}
