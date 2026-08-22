import { httpClient } from '@/lib/api/http-client'
import { toUser, type RawUser } from '@/lib/api/mappers'
import type { AuthResponse } from '@/types'

interface RawLoginResponse {
  token: string
  user: RawUser & { createdAt?: string }
}

export const authApi = {
  login: async (payload: { phone: string; name: string }) => {
    const { data } = await httpClient.post<RawLoginResponse>(
      '/auth/login',
      payload,
    )
    const authResponse: AuthResponse = {
      token: data.token,
      user: toUser(data.user),
    }
    return authResponse
  },

  me: async () => {
    const { data } = await httpClient.get<RawUser>('/auth/me')
    return toUser(data)
  },
}
