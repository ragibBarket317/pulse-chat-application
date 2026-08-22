import type { QueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/utils/query-keys'
import type { Message, MessagePage } from '@/types'

interface InfiniteMessagesData {
  pages: MessagePage[]
  pageParams: unknown[]
}

/**
 * Appends a message to the newest page of a conversation's cached message
 * history, de-duplicating by id. Shared by the socket handler and the
 * send-message mutation so both "a message arrived live" and "my own send
 * was confirmed" go through one correctly-typed code path instead of two
 * copies that could drift.
 */
export function appendMessageToCache(
  queryClient: QueryClient,
  message: Message,
): void {
  queryClient.setQueryData<InfiniteMessagesData>(
    queryKeys.conversations.messages(message.conversationId),
    (old) => {
      if (!old || old.pages.length === 0) return old
      const [firstPage, ...rest] = old.pages
      if (!firstPage) return old

      const alreadyExists = firstPage.messages.some((m) => m.id === message.id)
      if (alreadyExists) return old

      const updatedFirstPage: MessagePage = {
        hasMore: firstPage.hasMore,
        messages: [...firstPage.messages, message],
      }

      return { ...old, pages: [updatedFirstPage, ...rest] }
    },
  )
}
