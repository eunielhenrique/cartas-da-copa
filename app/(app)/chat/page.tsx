import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import ChatClient from '@/components/chat/ChatClient'
import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { MOCK_CONFIGS } from '@/lib/supabase/mockDb'
import MockLastMessage from '@/components/chat/MockLastMessage'

import { MessageIcon } from '@/components/ui/Icons'

export const metadata: Metadata = {
  title: 'Chat — StickTrack',
}

export default async function ChatPage({
  searchParams,
}: {
  searchParams: Promise<{ with?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const params = await searchParams
  const withUserId = params.with

  // ── Lista de conversas (sem ?with) ──────────────────────
  if (!withUserId) {
    const cookieStore = await cookies()
    const likesCookie = cookieStore.get('sticktrack_likes')?.value ?? ''
    const likedIds = likesCookie.split(',').filter(Boolean)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: convs } = await (supabase as any)
      .from('conversations')
      .select(`
        id, last_msg_at,
        user_a:profiles!conversations_user_a_id_fkey(id, display_name, username, avatar_url),
        user_b:profiles!conversations_user_b_id_fkey(id, display_name, username, avatar_url),
        messages(content, created_at, sender_id)
      `)
      .or(`user_a_id.eq.${user.id},user_b_id.eq.${user.id}`)
      .order('last_msg_at', { ascending: false })

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let conversations = ((convs ?? []) as any[]).map((c) => {
      const isA = c.user_a?.id === user.id
      const other = isA ? c.user_b : c.user_a
      const lastMsg = c.messages?.sort((a: { created_at: string }, b: { created_at: string }) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )[0]
      return { id: c.id, other, lastMsg, last_msg_at: c.last_msg_at, isMock: false }
    })

    // Adiciona as conversas de mock correspondentes aos likes do usuário
    likedIds.forEach((id) => {
      const m = MOCK_CONFIGS.find((cfg) => cfg.id === id)
      if (m) {
        if (!conversations.some((c) => c.other?.id === m.id)) {
          conversations.push({
            id: `mock-conv-${m.id}`,
            isMock: true,
            other: {
              id: m.id,
              display_name: m.name,
              username: m.name.toLowerCase().replace(/\s+/g, ''),
              avatar_url: m.avatar,
            },
            lastMsg: null,
            last_msg_at: null,
          })
        }
      }
    })

    return (
      <div className="chat-list-root">
        <header className="chat-list-header">
          <h1 className="chat-list-title">Conversas</h1>
          {conversations.length > 0 && (
            <span className="badge badge-verde">{conversations.length}</span>
          )}
        </header>

        {conversations.length === 0 ? (
          <div className="chat-list-empty">
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12, color: 'var(--muted)' }}>
              <MessageIcon size={40} />
            </div>
            <h2>Nenhuma conversa ainda</h2>
            <p>Toque em um match para iniciar uma conversa.</p>
            <Link href="/matches" className="btn btn-primary" id="go-to-matches-btn">
              Ver Matches
            </Link>
          </div>
        ) : (
          <div className="chat-list">
            {conversations.map((conv) => {
              const initials = (conv.other?.display_name ?? '?')
                .split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()
              return (
                <Link
                  key={conv.id}
                  href={`/chat?with=${conv.other?.id}`}
                  id={`conv-${conv.id}`}
                  className="conv-card"
                >
                  <div className="avatar avatar-md">
                    {conv.other?.avatar_url
                      ? <img src={conv.other.avatar_url} alt="" />
                      : <span>{initials}</span>
                    }
                  </div>
                  <div className="conv-info">
                    <div className="conv-name">{conv.other?.display_name}</div>
                    <div className="conv-last">
                      {conv.isMock ? (
                        <MockLastMessage
                          userId={conv.other.id}
                          fallbackText="Diga oi e combine a troca!"
                        />
                      ) : conv.lastMsg ? (
                        (conv.lastMsg.sender_id === user.id ? 'Você: ' : '') + conv.lastMsg.content
                      ) : (
                        'Nenhuma mensagem ainda'
                      )}
                    </div>
                  </div>
                  {conv.isMock ? (
                    <div className="conv-time">
                      <MockLastMessage
                        userId={conv.other.id}
                        type="time"
                        fallbackText="Recente"
                      />
                    </div>
                  ) : conv.last_msg_at ? (
                    <div className="conv-time">
                      {new Date(conv.last_msg_at).toLocaleTimeString('pt-BR', {
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </div>
                  ) : null}
                </Link>
              )
            })}
          </div>
        )}

        <style>{`
          .chat-list-root { padding: 0 0 20px; }

          .chat-list-header {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 20px 20px 16px;
          }

          .chat-list-title {
            font-family: var(--font-display);
            font-size: 26px;
            letter-spacing: 1px;
            line-height: 1;
          }

          .chat-list-empty {
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
            padding: 60px 32px;
            gap: 12px;
            color: var(--muted);
          }

          .chat-list-empty h2 { font-size: 18px; font-weight: 700; color: var(--texto); }
          .chat-list-empty p  { font-size: 13px; line-height: 1.5; }

          .chat-list {
            display: flex;
            flex-direction: column;
            padding: 0 16px;
            gap: 2px;
          }

          .conv-card {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 14px 12px;
            border-radius: var(--r-lg);
            text-decoration: none;
            color: inherit;
            transition: background 0.15s;
          }

          .conv-card:active { background: var(--card); }

          .conv-info {
            flex: 1;
            min-width: 0;
          }

          .conv-name {
            font-size: 14px;
            font-weight: 600;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .conv-last {
            font-size: 12px;
            color: var(--muted);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            margin-top: 2px;
          }

          .conv-time {
            font-size: 10px;
            color: var(--muted);
            white-space: nowrap;
            flex-shrink: 0;
          }
        `}</style>
      </div>
    )
  }

  // ── Conversa individual (?with=userId) ───────────────────
  if (withUserId && withUserId.startsWith('mock-user-')) {
    const mockUser = MOCK_CONFIGS.find((m) => m.id === withUserId)
    if (!mockUser) redirect('/chat')

    const mockIdNum = 10000 + parseInt(withUserId.replace('mock-user-', ''), 10)

    const otherProfile = {
      id: mockUser.id,
      display_name: mockUser.name,
      username: mockUser.name.toLowerCase().replace(/\s+/g, ''),
      avatar_url: mockUser.avatar,
      neighborhood: mockUser.neighborhood,
      give: mockUser.give,
      recv: mockUser.recv,
    }

    return (
      <ChatClient
        conversationId={mockIdNum}
        otherUser={otherProfile}
        currentUserId={user.id}
        initialMessages={[]} // Carregado via localStorage no cliente
      />
    )
  }

  const [userA, userB] = [user.id, withUserId].sort()

  // Busca ou cria conversa
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let { data: conv } = await (supabase as any)
    .from('conversations')
    .select('id')
    .eq('user_a_id', userA)
    .eq('user_b_id', userB)
    .maybeSingle()

  if (!conv) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: newConv } = await (supabase as any)
      .from('conversations')
      .insert({ user_a_id: userA, user_b_id: userB })
      .select('id')
      .single()
    conv = newConv
  }

  if (!conv) redirect('/chat')

  // Busca perfil do outro usuário
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: otherProfile } = await (supabase as any)
    .from('profiles')
    .select('id, display_name, username, avatar_url')
    .eq('id', withUserId)
    .single()

  if (!otherProfile) redirect('/chat')

  // Busca mensagens
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: messages } = await (supabase as any)
    .from('messages')
    .select('id, sender_id, content, created_at, read_at')
    .eq('conversation_id', conv.id)
    .order('created_at', { ascending: true })
    .limit(100)

  return (
    <ChatClient
      conversationId={conv.id}
      otherUser={otherProfile}
      currentUserId={user.id}
      initialMessages={messages ?? []}
    />
  )
}
