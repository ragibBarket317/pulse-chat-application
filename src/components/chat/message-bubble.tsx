import { AlertCircle, Check, Clock3 } from 'lucide-react'
import { cn } from '@/utils/cn'
import { formatMessageTime } from '@/utils/format-time'
import type { Message } from '@/types'

export function MessageBubble({
  message,
  isOwn,
  senderName,
  showSender,
  highlighted,
  onRetry,
}: {
  message: Message
  isOwn: boolean
  senderName?: string
  showSender: boolean
  highlighted?: boolean
  onRetry?: () => void
}) {
  return (
    <div
      id={`message-${message.id}`}
      className={cn('flex flex-col', isOwn ? 'items-end' : 'items-start')}
    >
      {showSender && !isOwn && senderName && (
        <span className="mb-1 ml-1 text-[11px] font-medium text-paper-200/50">
          {senderName}
        </span>
      )}
      <div
        className={cn(
          'max-w-[75%] rounded-chat px-3.5 py-2 text-sm leading-relaxed transition-shadow',
          isOwn
            ? 'rounded-br-sm bg-signal-500 text-ink-950'
            : 'rounded-bl-sm bg-ink-800 text-paper-50',
          highlighted && 'ring-2 ring-wire-500',
          message.status === 'failed' && 'opacity-70',
        )}
      >
        <p className="whitespace-pre-wrap break-words">{message.text}</p>
      </div>
      <div
        className={cn(
          'mt-1 flex items-center gap-1 px-1 text-[10px] text-paper-200/40',
          isOwn && 'flex-row-reverse',
        )}
      >
        <span>{formatMessageTime(message.createdAt)}</span>
        {isOwn && message.status === 'sending' && (
          <Clock3 className="h-3 w-3 animate-pulse" aria-label="Sending" />
        )}
        {isOwn && message.status === 'failed' && (
          <button
            onClick={onRetry}
            className="flex items-center gap-0.5 text-danger-400 hover:underline"
          >
            <AlertCircle className="h-3 w-3" /> Retry
          </button>
        )}
        {isOwn && (!message.status || message.status === 'sent') && (
          <Check className="h-3 w-3" aria-label="Sent" />
        )}
      </div>
    </div>
  )
}
