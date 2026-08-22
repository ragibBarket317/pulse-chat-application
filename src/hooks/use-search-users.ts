'use client'

import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { usersApi } from '@/lib/api/users.api'
import { queryKeys } from '@/utils/query-keys'

export function useSearchUsers(rawQuery: string) {
  const [debounced, setDebounced] = useState(rawQuery)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(rawQuery.trim()), 300)
    return () => clearTimeout(timer)
  }, [rawQuery])

  return useQuery({
    queryKey: queryKeys.users.search(debounced),
    queryFn: () => usersApi.search(debounced),
    enabled: debounced.length > 0,
  })
}
