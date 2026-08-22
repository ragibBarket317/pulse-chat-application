'use client'

import { useRef } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  messageSchema,
  type MessageFormValues,
} from '@/validators/message.schema'

export function MessageInput({
  onSend,
  onTyping,
  onStopTyping,
  disabled,
}: {
  onSend: (text: string) => void
  onTyping?: () => void
  onStopTyping?: () => void
  disabled?: boolean
}) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { isValid },
  } = useForm<MessageFormValues>({
    resolver: zodResolver(messageSchema),
    mode: 'onChange',
    defaultValues: { text: '' },
  })

  const { ref: rhfRef, ...textField } = register('text')

  const submit = handleSubmit((values) => {
    onSend(values.text.trim())
    onStopTyping?.()
    reset()
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  })

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (isValid) submit()
    }
  }

  const autoGrow = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
    if (el.value.trim().length > 0) {
      onTyping?.()
    } else {
      onStopTyping?.()
    }
  }

  return (
    <form
      onSubmit={submit}
      className="flex items-end gap-2 border-t border-ink-700 bg-ink-950 px-4 py-3"
    >
      <textarea
        {...textField}
        ref={(el) => {
          rhfRef(el)
          textareaRef.current = el
        }}
        onKeyDown={handleKeyDown}
        onInput={autoGrow}
        rows={1}
        placeholder="Write a message…"
        disabled={disabled}
        className="max-h-40 flex-1 resize-none rounded-xl border border-ink-600 bg-ink-900 px-3.5 py-2.5 text-sm text-paper-50 placeholder:text-paper-200/40 focus:outline-none focus:ring-2 focus:ring-signal-400/70 disabled:opacity-50"
      />
      <Button
        type="submit"
        size="icon"
        disabled={!isValid || disabled}
        aria-label="Send message"
      >
        <Send className="h-4 w-4" />
      </Button>
    </form>
  )
}
