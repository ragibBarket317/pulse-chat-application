'use client'

import { useState } from 'react'
import { Search, X, ChevronUp, ChevronDown } from 'lucide-react'
import type { Message } from '@/types'

export function MessageSearch({
  messages,
  onJumpTo,
}: {
  messages: Message[]
  onJumpTo: (messageId: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [matchIndex, setMatchIndex] = useState(0)

  const matches = query.trim()
    ? messages.filter((m) =>
        m.text.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : []

  const jump = (index: number) => {
    if (matches.length === 0) return
    const wrapped = (index + matches.length) % matches.length
    const match = matches[wrapped]
    if (!match) return
    setMatchIndex(wrapped)
    onJumpTo(match.id)
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        aria-label="Search in conversation"
        className="rounded-full p-2 text-paper-200/50 hover:bg-ink-700 hover:text-paper-50"
      >
        <Search className="h-4 w-4" />
      </button>
    )
  }

  return (
    <div className="flex items-center gap-1.5 rounded-full bg-ink-800 pl-3 pr-1.5">
      <Search className="h-3.5 w-3.5 text-paper-200/40" />
      <input
        autoFocus
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setMatchIndex(0)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') jump(matchIndex + (e.shiftKey ? -1 : 1))
          if (e.key === 'Escape') setOpen(false)
        }}
        placeholder="Search this chat"
        className="h-8 w-40 bg-transparent text-xs text-paper-50 placeholder:text-paper-200/40 focus:outline-none"
      />
      {query.trim() && (
        <span className="whitespace-nowrap text-[10px] text-paper-200/40">
          {matches.length ? `${matchIndex + 1}/${matches.length}` : '0/0'}
        </span>
      )}
      <button
        onClick={() => jump(matchIndex - 1)}
        disabled={matches.length === 0}
        className="rounded-full p-1 text-paper-200/50 hover:bg-ink-700 disabled:opacity-30"
      >
        <ChevronUp className="h-3.5 w-3.5" />
      </button>
      <button
        onClick={() => jump(matchIndex + 1)}
        disabled={matches.length === 0}
        className="rounded-full p-1 text-paper-200/50 hover:bg-ink-700 disabled:opacity-30"
      >
        <ChevronDown className="h-3.5 w-3.5" />
      </button>
      <button
        onClick={() => {
          setOpen(false)
          setQuery('')
        }}
        className="rounded-full p-1 text-paper-200/50 hover:bg-ink-700"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
