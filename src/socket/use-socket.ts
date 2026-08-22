'use client'

import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { getSocket, disconnectSocket } from '@/socket/socket-client'
import { useAuthStore } from '@/store/auth-store'
import {
  toConversation,
  toMessage,
  type RawConversation,
  type RawMessage,
} from '@/lib/api/mappers'
import { appendMessageToCache } from '@/utils/append-message-to-cache'
import { queryKeys } from '@/utils/query-keys'
import type { Conversation } from '@/types'

export type SocketStatus = 'connecting' | 'connected' | 'disconnected'

/**
 * Owns the single socket connection for an authenticated session and wires
 * server events straight into the React Query cache, so every screen that
 * reads conversations/messages via useQuery just re-renders for free —
 * no separate "live" state to keep in sync with the "fetched" state.
 */
export function useSocket() {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<SocketStatus>('connecting')
  const listenersAttached = useRef(false)

  useEffect(() => {
    if (!token) return

    const socket = getSocket(token)
    listenersAttached.current = true

    const onConnect = () => setStatus('connected')
    const onDisconnect = () => setStatus('disconnected')

    // NOTE: every REST endpoint returns Mongo-shaped payloads (`_id`,
    // `sender`, etc.), so the socket events are assumed to mirror that same
    // raw shape rather than the app's normalized domain types. Verify
    // against an actual live event and adjust the mapper call below if not.
    const onNewMessage = (raw: RawMessage) => {
      const message = toMessage(raw)
      appendMessageToCache(queryClient, message)

      queryClient.setQueryData<Conversation[]>(
        queryKeys.conversations.all(),
        (old) =>
          old?.map((c) =>
            c.id === message.conversationId
              ? {
                  ...c,
                  lastMessage: {
                    text: message.text,
                    createdAt: message.createdAt,
                    senderId: message.senderId,
                  },
                  updatedAt: message.createdAt,
                }
              : c,
          ),
      )
    }

    const onConversationUpdated = (raw: RawConversation) => {
      const conversation = toConversation(raw)
      queryClient.setQueryData<Conversation[]>(
        queryKeys.conversations.all(),
        (old) => {
          if (!old) return old
          const exists = old.some((c) => c.id === conversation.id)
          return exists
            ? old.map((c) => (c.id === conversation.id ? conversation : c))
            : [conversation, ...old]
        },
      )
    }

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('message:new', onNewMessage)
    socket.on('conversation:updated', onConversationUpdated)
    if (socket.connected) setStatus('connected')

    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('message:new', onNewMessage)
      socket.off('conversation:updated', onConversationUpdated)
    }
  }, [token, queryClient])

  useEffect(() => {
    if (!token) {
      disconnectSocket()
      setStatus('disconnected')
    }
  }, [token])

  return { status }
}
