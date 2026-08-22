'use client'

import { useInfiniteQuery } from '@tanstack/react-query'
import { conversationsApi } from '@/lib/api/conversations.api'
import { oldestMessageId } from '@/lib/api/mappers'
import { queryKeys } from '@/utils/query-keys'
import type { MessagePage } from '@/types'

export function useMessages(conversationId: string | null) {
  return useInfiniteQuery<MessagePage>({
    queryKey: queryKeys.conversations.messages(conversationId ?? ''),
    queryFn: ({ pageParam }) =>
      conversationsApi.getMessages(conversationId as string, {
        before: pageParam as string | undefined,
      }),
    initialPageParam: undefined,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? oldestMessageId(lastPage.messages) : undefined,
    enabled: Boolean(conversationId),
    staleTime: 10_000,
  })
}
