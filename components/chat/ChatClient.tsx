'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { SmileIcon, SendIcon, CheckIcon } from '@/components/ui/Icons'

function DoubleCheckIcon({ size = 13, ...props }: React.SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <polyline points="17 6 8.5 14.5 5 11" opacity="0.6" />
      <polyline points="22 6 13.5 14.5 11 12" />
    </svg>
  )
}

interface Message {
  id: number
  sender_id: string
  content: string
  created_at: string
  read_at: string | null
}

interface ChatClientProps {
  conversationId: number
  otherUser: {
    id: string
    display_name: string
    username: string
    avatar_url: string | null
    neighborhood?: string
    give?: string
    recv?: string
  }
  currentUserId: string
  initialMessages: Message[]
}

export default function ChatClient({
  conversationId,
  otherUser,
  currentUserId,
  initialMessages,
}: ChatClientProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  const isMock = otherUser.id.startsWith('mock-user-')

  // Scroll para o final
  const scrollBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => { scrollBottom() }, [messages, scrollBottom, isTyping])

  // Carregar mensagens do localStorage se for mock
  useEffect(() => {
    if (isMock) {
      try {
        const saved = localStorage.getItem(`sticktrack_chat_${otherUser.id}`)
        if (saved) {
          setMessages(JSON.parse(saved))
        }
      } catch (err) {
        console.error('Error loading mock messages:', err)
      }
    }
  }, [isMock, otherUser.id])

  // Realtime — escuta novas mensagens
  useEffect(() => {
    if (isMock) return

    const channel = supabase
      .channel(`conversation:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newMsg = payload.new as Message
          setMessages((prev) => {
            if (prev.some((m) => m.id === newMsg.id)) return prev
            return [...prev, newMsg]
          })
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [conversationId, supabase, isMock])

  // Envio de mensagem
  async function sendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim() || sending || isTyping) return

    const content = text.trim()
    setText('')

    // Otimista
    const tempId = Date.now()
    const tempMsg: Message = {
      id: tempId,
      sender_id: currentUserId,
      content,
      created_at: new Date().toISOString(),
      read_at: null,
    }

    const updatedMessages = [...messages, tempMsg]
    setMessages(updatedMessages)

    if (isMock) {
      // Salvar localmente
      localStorage.setItem(`sticktrack_chat_${otherUser.id}`, JSON.stringify(updatedMessages))

      // Delay de digitação simulado
      setIsTyping(true)
      
      setTimeout(() => {
        setIsTyping(false)
        
        let responseContent = 'Beleza! Qualquer mudança de planos a gente combina por aqui.'
        const userMsgCount = updatedMessages.filter(m => m.sender_id === currentUserId).length

        if (userMsgCount === 1) {
          responseContent = `Oi! Tudo bem? Vi no StickTrack que temos figurinhas para trocar. Eu posso te passar as que você precisa (como ${otherUser.give ?? 'as minhas repetidas'}) em troca das que eu preciso (como ${otherUser.recv ?? 'as suas repetidas'}). Onde fica bom para você encontrar?`
        } else if (userMsgCount === 2) {
          responseContent = `Para mim fica ótimo em algum lugar público por ${otherUser.neighborhood ?? 'Copacabana'}. Pode ser perto do metrô ou no shopping da região?`
        } else if (userMsgCount === 3) {
          responseContent = `Fechado então! Vou separar suas figurinhas aqui na pasta. Nos vemos no dia marcado! Valeu demais pela troca! Combinado!`
        }

        const replyMsg: Message = {
          id: Date.now() + 1,
          sender_id: otherUser.id,
          content: responseContent,
          created_at: new Date().toISOString(),
          read_at: new Date().toISOString(),
        }

        const finalMessages = [...updatedMessages, replyMsg]
        setMessages(finalMessages)
        localStorage.setItem(`sticktrack_chat_${otherUser.id}`, JSON.stringify(finalMessages))
      }, 1500 + Math.random() * 1000) // Entre 1.5s e 2.5s

      return
    }

    setSending(true)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('messages')
      .insert({ conversation_id: conversationId, sender_id: currentUserId, content })
      .select()
      .single()

    setSending(false)

    if (error || !data) {
      // Reverte mensagem temporária
      setMessages((prev) => prev.filter((m) => m.id !== tempId))
      setText(content)
    } else {
      // Substitui temporária pelo real
      setMessages((prev) => prev.map((m) => m.id === tempId ? data as Message : m))
    }
  }

  const initials = otherUser.display_name
    .split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="chat-root">
      {/* HEADER */}
      <header className="chat-header">
        <a href="/chat" className="chat-back">‹</a>
        <div className="avatar avatar-sm chat-avatar">
          {otherUser.avatar_url
            ? <img src={otherUser.avatar_url} alt={otherUser.display_name} />
            : <span>{initials}</span>
          }
        </div>
        <div className="chat-header-info">
          <div className="chat-header-name">{otherUser.display_name}</div>
          <div className="chat-header-user">@{otherUser.username}</div>
        </div>
      </header>

      {/* MESSAGES */}
      <div className="chat-messages">
        {messages.length === 0 && !isTyping && (
          <div className="chat-start">
            <div className="chat-start-icon" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '16px' }}>
              <SmileIcon size={48} style={{ color: 'var(--ouro)' }} />
            </div>
            <p>Comece a conversa! Combine sua troca de figurinhas com {otherUser.display_name}.</p>
          </div>
        )}

        {messages.map((msg) => {
          const isMine = msg.sender_id === currentUserId
          return (
            <div key={msg.id} className={`chat-msg ${isMine ? 'mine' : 'theirs'}`}>
              <div className="chat-bubble">
                <p className="chat-text">{msg.content}</p>
                <span className="chat-time">
                  {formatTime(msg.created_at)}
                  {isMine && (
                    <span className="chat-read-indicator" style={{ display: 'inline-flex', marginLeft: '4px', verticalAlign: 'middle' }}>
                      {msg.read_at ? (
                        <DoubleCheckIcon size={13} style={{ color: 'var(--fwc-cyan, #00F0FF)' }} />
                      ) : (
                        <CheckIcon size={13} style={{ opacity: 0.5 }} />
                      )}
                    </span>
                  )}
                </span>
              </div>
            </div>
          )
        })}

        {isTyping && (
          <div className="chat-msg theirs">
            <div className="chat-bubble typing-bubble">
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* INPUT */}
      <form className="chat-input-area" onSubmit={sendMessage}>
        <input
          id="chat-input"
          type="text"
          className="chat-input"
          placeholder="Digite uma mensagem..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoComplete="off"
        />
        <button
          type="submit"
          className="chat-send"
          id="chat-send-btn"
          disabled={!text.trim() || sending || isTyping}
          aria-label="Enviar mensagem"
          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
        >
          {sending || isTyping ? '…' : <SendIcon size={18} />}
        </button>
      </form>

      <style>{`
        .chat-root {
          display: flex;
          flex-direction: column;
          height: 100vh;
          height: 100dvh;
          max-height: calc(100vh - 68px);
        }

        /* HEADER */
        .chat-header {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 16px;
          background: rgba(14, 20, 32, 0.95);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--borda);
          flex-shrink: 0;
        }

        .chat-back {
          font-size: 24px;
          color: var(--verde);
          text-decoration: none;
          line-height: 1;
          padding: 4px;
        }

        .chat-avatar { flex-shrink: 0; }

        .chat-header-info { flex: 1; min-width: 0; }
        .chat-header-name {
          font-size: 14px;
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .chat-header-user { font-size: 11px; color: var(--muted); }

        /* MESSAGES */
        .chat-messages {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          scrollbar-width: none;
        }
        .chat-messages::-webkit-scrollbar { display: none; }

        .chat-start {
          text-align: center;
          padding: 32px 24px;
          color: var(--muted);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }
        .chat-start-icon { font-size: 36px; }
        .chat-start p { font-size: 13px; line-height: 1.5; max-width: 240px; }

        .chat-msg {
          display: flex;
          max-width: 80%;
        }
        .chat-msg.mine   { align-self: flex-end; }
        .chat-msg.theirs { align-self: flex-start; }

        .chat-bubble {
          padding: 10px 14px;
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .mine   .chat-bubble { background: var(--verde); color: #000; border-bottom-right-radius: 4px; }
        .theirs .chat-bubble { background: var(--card); border: 1px solid var(--borda); border-bottom-left-radius: 4px; }

        .chat-text { font-size: 14px; line-height: 1.4; word-break: break-word; }

        .chat-time {
          font-size: 9px;
          align-self: flex-end;
          opacity: 0.6;
        }
        .mine .chat-time { color: rgba(0,0,0,0.5); }

        .chat-read { letter-spacing: -1px; }

        /* TYPING ANIMATION */
        .typing-bubble {
          display: flex;
          align-items: center;
          gap: 4px;
          height: 36px;
          padding: 0 16px;
          background: var(--card);
          border: 1px solid var(--borda);
          border-bottom-left-radius: 4px;
          border-radius: 16px;
        }

        .dot {
          width: 6px;
          height: 6px;
          background: var(--muted);
          border-radius: 50%;
          opacity: 0.4;
          animation: blink 1.4s infinite both;
        }

        .dot:nth-child(2) {
          animation-delay: 0.2s;
        }

        .dot:nth-child(3) {
          animation-delay: 0.4s;
        }

        @keyframes blink {
          0% {
            opacity: 0.4;
            transform: scale(1);
          }
          20% {
            opacity: 1;
            transform: scale(1.2);
          }
          100% {
            opacity: 0.4;
            transform: scale(1);
          }
        }

        /* INPUT */
        .chat-input-area {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 16px;
          border-top: 1px solid var(--borda);
          background: var(--card);
          flex-shrink: 0;
        }

        .chat-input {
          flex: 1;
          background: var(--card-2);
          border: 1px solid var(--borda);
          border-radius: var(--r-full);
          padding: 10px 16px;
          color: var(--texto);
          font-family: var(--font-body);
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s;
        }
        .chat-input:focus { border-color: var(--verde); }
        .chat-input::placeholder { color: var(--muted); }

        .chat-send {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--verde);
          color: #000;
          border: none;
          font-size: 16px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.15s;
        }
        .chat-send:disabled { opacity: 0.4; cursor: not-allowed; }
        .chat-send:not(:disabled):active { transform: scale(0.92); }
      `}</style>
    </div>
  )
}
