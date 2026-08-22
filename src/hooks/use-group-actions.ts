'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { conversationsApi } from '@/lib/api/conversations.api'
import { queryKeys } from '@/utils/query-keys'
import type { Conversation } from '@/types'

function replaceConversation(
  queryClient: ReturnType<typeof useQueryClient>,
  conversation: Conversation,
) {
  queryClient.setQueryData<Conversation[]>(
    queryKeys.conversations.all(),
    (old) => old?.map((c) => (c.id === conversation.id ? conversation : c)),
  )
}

export function useAddParticipants(conversationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (userIds: string[]) =>
      conversationsApi.addParticipants(conversationId, userIds),
    onSuccess: (conversation) => replaceConversation(queryClient, conversation),
  })
}

export function usePromoteAdmin(conversationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (userId: string) =>
      conversationsApi.promoteToAdmin(conversationId, userId),
    onSuccess: (conversation) => replaceConversation(queryClient, conversation),
  })
}

export function useRenameGroup(conversationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (name: string) => conversationsApi.rename(conversationId, name),
    onSuccess: (conversation) => replaceConversation(queryClient, conversation),
  })
}

export function useRemoveParticipant(conversationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (userId: string) =>
      conversationsApi.removeParticipant(conversationId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all() })
    },
  })
}
