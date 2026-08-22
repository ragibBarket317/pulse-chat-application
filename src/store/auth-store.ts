import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { AUTH_TOKEN_STORAGE_KEY } from '@/constants'
import type { User } from '@/types'

interface AuthState {
  token: string | null
  user: User | null
  isHydrated: boolean
  setSession: (token: string, user: User) => void
  setUser: (user: User) => void
  logout: () => void
  setHydrated: () => void
}

/**
 * Auth is deliberately kept in Zustand (client UI state), not React Query
 * (server-cache state). The token/current-user pair drives routing and
 * every request header — it isn't "fetched data" so much as session state.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isHydrated: false,
      setSession: (token, user) => set({ token, user }),
      setUser: (user) => set({ user }),
      logout: () => set({ token: null, user: null }),
      setHydrated: () => set({ isHydrated: true }),
    }),
    {
      name: AUTH_TOKEN_STORAGE_KEY,
      onRehydrateStorage: () => (state) => {
        state?.setHydrated()
      },
    },
  ),
)
