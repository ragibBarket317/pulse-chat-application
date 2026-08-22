'use client'

import { useEffect, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { ConversationList } from '@/components/chat/conversation-list'
import { OfflineBanner } from '@/components/chat/offline-banner'
import { useAuthStore } from '@/store/auth-store'
import { useCurrentUser } from '@/hooks/use-current-user'
import { useSocket } from '@/socket/use-socket'
import { useOutboxSync } from '@/hooks/use-outbox-sync'
import { SocketStatusContext } from '@/socket/socket-status-context'

export default function ChatLayout({ children }: { children: ReactNode }) {
  const router = useRouter()
  const token = useAuthStore((s) => s.token)
  const isHydrated = useAuthStore((s) => s.isHydrated)

  useEffect(() => {
    if (isHydrated && !token) router.replace('/login')
  }, [isHydrated, token, router])

  const { status: socketStatus } = useSocket()
  useOutboxSync()
  useCurrentUser()

  if (!isHydrated || !token) {
    return <div className="h-screen bg-ink-950" />
  }

  return (
    <SocketStatusContext.Provider value={socketStatus}>
      <div className="flex h-screen flex-col bg-ink-950">
        <OfflineBanner />
        <div className="flex min-h-0 flex-1">
          <ConversationList />
          {children}
        </div>
      </div>
    </SocketStatusContext.Provider>
  )
}
