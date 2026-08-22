'use client'

import { useQuery } from '@tanstack/react-query'
import { conversationsApi } from '@/lib/api/conversations.api'
import { useAuthStore } from '@/store/auth-store'
import { queryKeys } from '@/utils/query-keys'

export function useConversations() {
  const token = useAuthStore((s) => s.token)

  return useQuery({
    queryKey: queryKeys.conversations.all(),
    queryFn: conversationsApi.list,
    enabled: Boolean(token),
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  })
}
