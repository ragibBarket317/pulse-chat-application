'use client'

import { useEffect, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { OfflineBanner } from '@/components/chat/offline-banner'
import { useAuthStore } from '@/store/auth-store'

export default function ChatLayout({ children }: { children: ReactNode }) {
  const router = useRouter()
  const token = useAuthStore((s) => s.token)
  const isHydrated = useAuthStore((s) => s.isHydrated)

  useEffect(() => {
    if (isHydrated && !token) router.replace('/login')
  }, [isHydrated, token, router])

  if (!isHydrated || !token) {
    return <div className="h-screen bg-ink-950" />
  }

  return (
    <div className="flex h-screen flex-col bg-ink-950">
      <OfflineBanner />
      <div className="flex min-h-0 flex-1">{children}</div>
    </div>
  )
}
