'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ChevronDown,
  Info,
  Loader2,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { ErrorBanner } from '@/components/ui/error-banner'
import { Button } from '@/components/ui/button'
import { ChatPanelSkeleton } from '@/components/chat/chat-panel-skeleton'
import { EmptyState } from '@/components/chat/empty-state'
import { MessageBubble } from '@/components/chat/message-bubble'
import { MessageInput } from '@/components/chat/message-input'
import { MessageSearch } from '@/components/chat/message-search'
import { TypingIndicator } from '@/components/chat/typing-indicator'
import { GroupInfoDialog } from '@/components/chat/group-info-dialog'
import { useMessages } from '@/hooks/use-messages'
import { useSendMessage } from '@/hooks/use-send-message'
import { useAutoScroll } from '@/hooks/use-auto-scroll'
import { useTypingIndicator } from '@/hooks/use-typing-indicator'
import { useAuthStore } from '@/store/auth-store'
import { useOutboxStore, outboxEntryToMessage } from '@/store/outbox-store'
import { formatDayDivider, isSameDay } from '@/utils/format-time'
import type { SocketStatus } from '@/socket/use-socket'
import type { Conversation, Message } from '@/types'

export function ChatPanel({
  conversation,
  socketStatus,
}: {
  conversation: Conversation
  socketStatus: SocketStatus
}) {
  const currentUser = useAuthStore((s) => s.user)
  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useMessages(conversation.id)
  const { send, retry } = useSendMessage(conversation.id)
  const { typingUserIds, notifyTyping, stopTypingNow } = useTypingIndicator(
    conversation.id,
  )
  const outboxEntries = useOutboxStore((s) => s.entriesFor(conversation.id))
  const [showGroupInfo, setShowGroupInfo] = useState(false)
  const [highlightedId, setHighlightedId] = useState<string | null>(null)

  const serverMessages = useMemo(
    () =>
      (data?.pages.flatMap((p) => p.messages) ?? [])
        .slice()
        .sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        ),
    [data],
  )

  const pendingMessages = useMemo(
    () =>
      outboxEntries.map((e) => outboxEntryToMessage(e, currentUser?.id ?? '')),
    [outboxEntries, currentUser?.id],
  )

  const allMessages = useMemo(
    () => [...serverMessages, ...pendingMessages],
    [serverMessages, pendingMessages],
  )

  const typingNames = useMemo(
    () =>
      typingUserIds
        .map((id) => conversation.participants.find((p) => p.id === id)?.name)
        .filter((name): name is string => Boolean(name)),
    [typingUserIds, conversation.participants],
  )

  const { containerRef, isAtBottom, scrollToBottom } = useAutoScroll(
    conversation.id,
    allMessages.length,
  )

  const other = conversation.participants.find((p) => p.id !== currentUser?.id)
  const title =
    conversation.type === 'group'
      ? (conversation.name ?? 'Group')
      : (other?.name ?? 'Unknown')

  const jumpToMessage = (messageId: string) => {
    setHighlightedId(messageId)
    document
      .getElementById(`message-${messageId}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => setHighlightedId(null), 1600)
  }

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    if (el.scrollTop < 80 && hasNextPage && !isFetchingNextPage) {
      const prevHeight = el.scrollHeight
      fetchNextPage().then(() => {
        requestAnimationFrame(() => {
          el.scrollTop = el.scrollHeight - prevHeight
        })
      })
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-full flex-1 flex-col">
        <PanelHeader
          title={title}
          isGroup={conversation.type === 'group'}
          memberCount={conversation.participants.length}
          socketStatus={socketStatus}
          messages={[]}
          onJumpTo={jumpToMessage}
          onOpenInfo={() => setShowGroupInfo(true)}
        />
        <ChatPanelSkeleton />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex h-full flex-1 items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <ErrorBanner
            message="Couldn't load this conversation."
            onRetry={() => refetch()}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-1 flex-col">
      <PanelHeader
        title={title}
        isGroup={conversation.type === 'group'}
        memberCount={conversation.participants.length}
        socketStatus={socketStatus}
        messages={allMessages}
        onJumpTo={jumpToMessage}
        onOpenInfo={() => setShowGroupInfo(true)}
      />

      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="relative flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-6"
      >
        {isFetchingNextPage && (
          <div className="flex justify-center py-2">
            <Loader2 className="h-4 w-4 animate-spin text-paper-200/40" />
          </div>
        )}

        {allMessages.length === 0 ? (
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="Say hello"
            description={`This is the start of your conversation with ${title}.`}
          />
        ) : (
          allMessages.map((message, i) => {
            const previous = allMessages[i - 1]
            const showDivider =
              !previous || !isSameDay(previous.createdAt, message.createdAt)
            const isOwn = message.senderId === currentUser?.id
            const showSender =
              conversation.type === 'group' &&
              (!previous || previous.senderId !== message.senderId)
            const sender = conversation.participants.find(
              (p) => p.id === message.senderId,
            )

            return (
              <div key={message.id}>
                {showDivider && (
                  <div className="my-4 flex items-center justify-center">
                    <span className="rounded-full bg-ink-800 px-3 py-1 text-[10px] font-medium uppercase tracking-wide text-paper-200/40">
                      {formatDayDivider(message.createdAt)}
                    </span>
                  </div>
                )}
                <MessageBubble
                  message={message}
                  isOwn={isOwn}
                  senderName={sender?.name}
                  showSender={showSender}
                  highlighted={highlightedId === message.id}
                  onRetry={() => retry(message.id, message.text)}
                />
              </div>
            )
          })
        )}
      </div>

      {!isAtBottom && (
        <button
          onClick={() => scrollToBottom()}
          aria-label="Jump to latest message"
          className="absolute bottom-24 right-6 flex h-9 w-9 items-center justify-center rounded-full bg-ink-700 text-paper-50 shadow-lg ring-1 ring-ink-600 hover:bg-ink-600"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      )}

      <TypingIndicator names={typingNames} />
      <MessageInput
        onSend={(text) => {
          stopTypingNow()
          send(text)
        }}
        onTyping={notifyTyping}
        onStopTyping={stopTypingNow}
      />

      <GroupInfoDialog
        open={showGroupInfo}
        onClose={() => setShowGroupInfo(false)}
        conversation={conversation}
        currentUserId={currentUser?.id}
      />
    </div>
  )
}

function PanelHeader({
  title,
  isGroup,
  memberCount,
  socketStatus,
  messages,
  onJumpTo,
  onOpenInfo,
}: {
  title: string
  isGroup: boolean
  memberCount: number
  socketStatus: SocketStatus
  messages: Message[]
  onJumpTo: (id: string) => void
  onOpenInfo: () => void
}) {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-ink-700 px-4 py-3 sm:px-6">
      <Link
        href="/app"
        aria-label="Back to conversations"
        className="rounded-full p-2 text-paper-200/50 hover:bg-ink-700 hover:text-paper-50 sm:hidden"
      >
        <ArrowLeft className="h-4 w-4" />
      </Link>
      <button
        onClick={isGroup ? onOpenInfo : undefined}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        <Avatar name={title} />
        <div className="min-w-0">
          <p className="truncate font-display text-base text-paper-50">
            {title}
          </p>
          <p className="flex items-center gap-1 text-xs text-paper-200/50">
            {isGroup ? `${memberCount} members` : socketLabel(socketStatus)}
          </p>
        </div>
      </button>

      <div className="flex items-center gap-1.5">
        <MessageSearch messages={messages} onJumpTo={onJumpTo} />
        {isGroup && (
          <button
            onClick={onOpenInfo}
            aria-label="Group info"
            className="rounded-full p-2 text-paper-200/50 hover:bg-ink-700 hover:text-paper-50"
          >
            <Info className="h-4 w-4" />
          </button>
        )}
        <span className="ml-1 hidden items-center gap-1 text-[11px] text-paper-200/40 sm:flex">
          {socketStatus === 'connected' ? (
            <Wifi className="h-3 w-3 text-signal-400" />
          ) : (
            <WifiOff className="h-3 w-3" />
          )}
        </span>
      </div>
    </header>
  )
}

function socketLabel(status: SocketStatus) {
  if (status === 'connected') return 'Live'
  if (status === 'connecting') return 'Connecting…'
  return 'Reconnecting…'
}
