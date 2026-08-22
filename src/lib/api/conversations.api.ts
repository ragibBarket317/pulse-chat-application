import { httpClient } from '@/lib/api/http-client'
import { MESSAGES_PAGE_SIZE } from '@/constants'
import {
  toConversation,
  toMessage,
  type RawConversation,
  type RawGroupConversation,
  type RawMessage,
} from '@/lib/api/mappers'
import type { MessagePage } from '@/types'

export interface RawStartDirectResponse {
  _id: string
  participants: string[]
  createdAt: string
}

export const conversationsApi = {
  list: async () => {
    const { data } = await httpClient.get<{ data: RawConversation[] }>(
      '/conversations',
    )
    return data.data.map(toConversation)
  },

  startDirect: async (userId: string) => {
    const { data } = await httpClient.post<RawStartDirectResponse>(
      '/conversations',
      { userId },
    )
    return data
  },

  createGroup: async (payload: { name: string; participantIds: string[] }) => {
    const { data } = await httpClient.post<RawGroupConversation>(
      '/conversations/group',
      payload,
    )
    return toConversation(data)
  },

  getMessages: async (
    conversationId: string,
    params: { before?: string; limit?: number } = {},
  ) => {
    const { data } = await httpClient.get<{
      messages: RawMessage[]
      hasMore: boolean
    }>(`/conversations/${conversationId}/messages`, {
      params: { limit: MESSAGES_PAGE_SIZE, ...params },
    })
    const page: MessagePage = {
      messages: data.messages.map(toMessage),
      hasMore: data.hasMore,
    }
    return page
  },

  // NOTE: response shape for the four endpoints below hasn't been directly
  // confirmed against the live API yet — assumed to mirror the unwrapped
  // RawGroupConversation shape returned by POST /conversations/group.
  // Verify and adjust if the live responses differ.
  addParticipants: async (conversationId: string, userIds: string[]) => {
    const { data } = await httpClient.post<RawGroupConversation>(
      `/conversations/${conversationId}/participants`,
      { userIds },
    )
    return toConversation(data)
  },

  removeParticipant: async (conversationId: string, userId: string) => {
    await httpClient.delete(
      `/conversations/${conversationId}/participants/${userId}`,
    )
  },

  promoteToAdmin: async (conversationId: string, userId: string) => {
    const { data } = await httpClient.post<RawGroupConversation>(
      `/conversations/${conversationId}/admins`,
      { userId },
    )
    return toConversation(data)
  },

  rename: async (conversationId: string, name: string) => {
    const { data } = await httpClient.patch<RawGroupConversation>(
      `/conversations/${conversationId}`,
      { name },
    )
    return toConversation(data)
  },
}
