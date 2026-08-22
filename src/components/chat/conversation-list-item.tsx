import Link from 'next/link'
import { Users } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { cn } from '@/utils/cn'
import { formatConversationTimestamp } from '@/utils/format-time'
import type { Conversation } from '@/types'

export function ConversationListItem({
  conversation,
  currentUserId,
  isActive,
}: {
  conversation: Conversation
  currentUserId?: string
  isActive: boolean
}) {
  const isGroup = conversation.type === 'group'
  const other = conversation.participants.find((p) => p.id !== currentUserId)
  const displayName = isGroup
    ? (conversation.name ?? 'Untitled group')
    : (other?.name ?? 'Unknown')

  return (
    <Link
      href={`/app/c/${conversation.id}`}
      className={cn(
        'flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors',
        isActive ? 'bg-ink-700' : 'hover:bg-ink-800',
      )}
    >
      <div className="relative shrink-0">
        <Avatar name={displayName} />
        {isGroup && (
          <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-ink-800 text-signal-400 ring-2 ring-ink-900">
            <Users className="h-2.5 w-2.5" />
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-sm font-medium text-paper-50">
            {displayName}
          </p>
          {conversation.lastMessage && (
            <span className="shrink-0 text-[11px] text-paper-200/50">
              {formatConversationTimestamp(conversation.lastMessage.createdAt)}
            </span>
          )}
        </div>
        <p className="truncate text-xs text-paper-200/60">
          {conversation.lastMessage
            ? `${conversation.lastMessage.senderId === currentUserId ? 'You: ' : ''}${conversation.lastMessage.text}`
            : 'No messages yet'}
        </p>
      </div>
    </Link>
  )
}
