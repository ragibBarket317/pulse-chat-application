'use client'

import { useParams } from 'next/navigation'
import { MessageCircleOff } from 'lucide-react'
import { ChatPanel } from '@/components/chat/chat-panel'
import { ChatPanelSkeleton } from '@/components/chat/chat-panel-skeleton'
import { EmptyState } from '@/components/chat/empty-state'
import { useConversations } from '@/hooks/use-conversations'
import { useSocketStatus } from '@/socket/socket-status-context'

export default function ConversationPage() {
  const { id } = useParams<{ id: string }>()
  const { data: conversations, isLoading } = useConversations()
  const socketStatus = useSocketStatus()

  const conversation = conversations?.find((c) => c.id === id)

  if (isLoading) {
    return (
      <main className="flex flex-1 flex-col">
        <ChatPanelSkeleton />
      </main>
    )
  }

  if (!conversation) {
    return (
      <main className="flex flex-1">
        <EmptyState
          icon={<MessageCircleOff className="h-6 w-6" />}
          title="Conversation not found"
          description="It may have been removed, or you may not have access to it anymore."
        />
      </main>
    )
  }

  return (
    <main className="flex flex-1">
      <ChatPanel conversation={conversation} socketStatus={socketStatus} />
    </main>
  )
}
