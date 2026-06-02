'use client'

import { useEffect, useState } from 'react'

interface Message {
  id: number
  sender_id: string
  content: string
  created_at: string
  read_at: string | null
}

interface MockLastMessageProps {
  userId: string
  type?: 'content' | 'time'
  fallbackText: string
}

export default function MockLastMessage({
  userId,
  type = 'content',
  fallbackText,
}: MockLastMessageProps) {
  const [value, setValue] = useState(fallbackText)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`sticktrack_chat_${userId}`)
      if (saved) {
        const msgs = JSON.parse(saved) as Message[]
        if (Array.isArray(msgs) && msgs.length > 0) {
          const last = msgs[msgs.length - 1]
          if (type === 'content') {
            setValue(last.content)
          } else if (type === 'time') {
            setValue(
              new Date(last.created_at).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
              })
            )
          }
        }
      }
    } catch (err) {
      console.error('Error loading mock last message:', err)
    }
  }, [userId, type])

  return <span>{value}</span>
}
