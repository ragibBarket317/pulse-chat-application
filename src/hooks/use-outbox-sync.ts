'use client'

import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { messagesApi } from '@/lib/api/messages.api'
import { useOnlineStatus } from '@/hooks/use-online-status'
import { useOutboxStore } from '@/store/outbox-store'
import { queryKeys } from '@/utils/query-keys'

export function useOutboxSync() {
  const isOnline = useOnlineStatus()
  const entries = useOutboxStore((s) => s.entries)
  const updateStatus = useOutboxStore((s) => s.updateStatus)
  const remove = useOutboxStore((s) => s.remove)
  const queryClient = useQueryClient()
  const isSyncing = useRef(false)

  useEffect(() => {
    if (!isOnline || isSyncing.current) return
    const pending = entries.filter((e) => e.status !== 'sending')
    if (pending.length === 0) return

    isSyncing.current = true
    ;(async () => {
      for (const entry of pending) {
        updateStatus(entry.clientId, 'sending')
        try {
          await messagesApi.send({
            conversationId: entry.conversationId,
            text: entry.text,
          })
          remove(entry.clientId)
          queryClient.invalidateQueries({
            queryKey: queryKeys.conversations.messages(entry.conversationId),
          })
        } catch {
          updateStatus(entry.clientId, 'failed')
        }
      }
      isSyncing.current = false
    })()
    // Only react to connectivity flipping back on, not every entries change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline])
}
