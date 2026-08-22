'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { conversationsApi } from '@/lib/api/conversations.api'
import { queryKeys } from '@/utils/query-keys'
import type { Conversation, User } from '@/types'

export function useStartConversation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (targetUser: User) => {
      const raw = await conversationsApi.startDirect(targetUser.id)
      const conversation: Conversation = {
        id: raw._id,
        type: 'direct',
        name: null,
        participants: [targetUser],
        lastMessage: null,
        updatedAt: raw.createdAt,
      }
      return conversation
    },
    onSuccess: (conversation) => upsertConversation(queryClient, conversation),
  })
}

export function useCreateGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: { name: string; participantIds: string[] }) =>
      conversationsApi.createGroup(payload),
    onSuccess: (conversation) => upsertConversation(queryClient, conversation),
  })
}

function upsertConversation(
  queryClient: ReturnType<typeof useQueryClient>,
  conversation: Conversation,
) {
  queryClient.setQueryData<Conversation[]>(
    queryKeys.conversations.all(),
    (old) => {
      if (!old) return [conversation]
      const exists = old.some((c) => c.id === conversation.id)
      return exists
        ? old.map((c) => (c.id === conversation.id ? conversation : c))
        : [conversation, ...old]
    },
  )
}
