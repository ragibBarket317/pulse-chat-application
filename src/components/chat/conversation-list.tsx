'use client'

import { useMemo, useState } from 'react'
import { useParams, usePathname } from 'next/navigation'
import { MessageSquarePlus, Users, Inbox, LogOut } from 'lucide-react'
import { ConversationListItem } from '@/components/chat/conversation-list-item'
import { ConversationListSkeleton } from '@/components/chat/conversation-list-skeleton'
import { EmptyState } from '@/components/chat/empty-state'
import { NewConversationDialog } from '@/components/chat/new-conversation-dialog'
import { CreateGroupDialog } from '@/components/chat/create-group-dialog'
import { ErrorBanner } from '@/components/ui/error-banner'
import { Avatar } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { useConversations } from '@/hooks/use-conversations'
import { useAuthStore } from '@/store/auth-store'
import { cn } from '@/utils/cn'

export function ConversationList() {
  const { data, isLoading, isError, refetch } = useConversations()
  const currentUser = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const params = useParams<{ id?: string }>()
  const pathname = usePathname()
  const isViewingConversation = pathname?.startsWith('/app/c/')
  const [filter, setFilter] = useState('')
  const [showNewChat, setShowNewChat] = useState(false)
  const [showNewGroup, setShowNewGroup] = useState(false)

  const filtered = useMemo(() => {
    if (!data) return []
    if (!filter.trim()) return data
    const q = filter.toLowerCase()
    return data.filter((c) => {
      const name =
        c.type === 'group'
          ? (c.name ?? '')
          : (c.participants.find((p) => p.id !== currentUser?.id)?.name ?? '')
      return name.toLowerCase().includes(q)
    })
  }, [data, filter, currentUser?.id])

  return (
    <aside
      className={cn(
        'h-full w-full max-w-sm flex-col border-r border-ink-700 bg-ink-950',
        isViewingConversation ? 'hidden sm:flex' : 'flex',
      )}
    >
      <header className="flex items-center justify-between gap-2 px-4 pb-3 pt-5">
        <div className="flex items-center gap-2.5">
          <Avatar name={currentUser?.name ?? '?'} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-paper-50">
              {currentUser?.name}
            </p>
            <p className="truncate text-xs text-paper-200/50">
              {currentUser?.phone}
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          aria-label="Log out"
          className="rounded-full p-2 text-paper-200/50 hover:bg-ink-700 hover:text-paper-50"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </header>

      <div className="flex gap-2 px-4 pb-3">
        <button
          onClick={() => setShowNewChat(true)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-ink-800 py-2 text-xs font-medium text-paper-50 hover:bg-ink-700"
        >
          <MessageSquarePlus className="h-3.5 w-3.5" />
          New chat
        </button>
        <button
          onClick={() => setShowNewGroup(true)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-ink-800 py-2 text-xs font-medium text-paper-50 hover:bg-ink-700"
        >
          <Users className="h-3.5 w-3.5" />
          New group
        </button>
      </div>

      <div className="px-4 pb-3">
        <Input
          placeholder="Filter conversations"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>

      <div className="flex-1 overflow-y-auto pb-4">
        {isLoading && <ConversationListSkeleton />}

        {isError && (
          <div className="px-4">
            <ErrorBanner
              message="Couldn't load your conversations."
              onRetry={() => refetch()}
            />
          </div>
        )}

        {!isLoading && !isError && filtered.length === 0 && (
          <EmptyState
            icon={<Inbox className="h-6 w-6" />}
            title={data?.length ? 'No matches' : 'No conversations yet'}
            description={
              data?.length
                ? 'Try a different search term.'
                : 'Start a new chat or create a group to get going.'
            }
          />
        )}

        <div className="space-y-0.5 px-2">
          {filtered.map((conversation) => (
            <ConversationListItem
              key={conversation.id}
              conversation={conversation}
              currentUserId={currentUser?.id}
              isActive={params?.id === conversation.id}
            />
          ))}
        </div>
      </div>

      <NewConversationDialog
        open={showNewChat}
        onClose={() => setShowNewChat(false)}
      />
      <CreateGroupDialog
        open={showNewGroup}
        onClose={() => setShowNewGroup(false)}
      />
    </aside>
  )
}
