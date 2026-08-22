'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { messagesApi } from '@/lib/api/messages.api'
import { useAuthStore } from '@/store/auth-store'
import { useOnlineStatus } from '@/hooks/use-online-status'
import { useOutboxStore } from '@/store/outbox-store'
import { appendMessageToCache } from '@/utils/append-message-to-cache'
import { queryKeys } from '@/utils/query-keys'
import type { Conversation } from '@/types'

export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient()
  const userId = useAuthStore((s) => s.user?.id)
  const isOnline = useOnlineStatus()
  const enqueue = useOutboxStore((s) => s.enqueue)
  const updateStatus = useOutboxStore((s) => s.updateStatus)
  const remove = useOutboxStore((s) => s.remove)

  const send = useCallback(
    async (text: string) => {
      const clientId = `local-${crypto.randomUUID()}`
      const createdAt = new Date().toISOString()

      enqueue({ clientId, conversationId, text, createdAt, status: 'sending' })

      if (!isOnline) {
        updateStatus(clientId, 'failed')
        return
      }

      try {
        const message = await messagesApi.send({ conversationId, text })
        remove(clientId)

        // Merge the confirmed message into the cache so it renders with its
        // real server id instead of the temporary local one.
        appendMessageToCache(queryClient, message)

        queryClient.setQueryData<Conversation[]>(
          queryKeys.conversations.all(),
          (old) =>
            old?.map((c) =>
              c.id === conversationId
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
      } catch {
        updateStatus(clientId, 'failed')
      }
    },
    [conversationId, enqueue, isOnline, queryClient, remove, updateStatus],
  )

  const retry = useCallback(
    async (clientId: string, text: string) => {
      updateStatus(clientId, 'sending')
      try {
        const message = await messagesApi.send({ conversationId, text })
        remove(clientId)
        queryClient.invalidateQueries({
          queryKey: queryKeys.conversations.messages(conversationId),
        })
        void message
      } catch {
        updateStatus(clientId, 'failed')
      }
    },
    [conversationId, queryClient, remove, updateStatus],
  )

  return { send, retry, discard: remove, currentUserId: userId }
}
