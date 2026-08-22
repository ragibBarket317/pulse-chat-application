'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuthStore } from '@/store/auth-store'
import { getSocket } from '@/socket/socket-client'

const TYPING_STOP_DELAY_MS = 2000
/** If a "stop" event is ever missed, drop a stale typer after this long. */
const TYPING_STALE_TIMEOUT_MS = 5000

interface TypingPayload {
  conversationId: string
  userId: string
}

/**
 * Live "X is typing…" for a single open conversation.
 *
 * - `notifyTyping()` — call on every keystroke in the composer. Emits
 *   `typing:start` immediately (throttled), then schedules `typing:stop`
 *   after a short pause with no further keystrokes.
 * - `typingUserIds` — ids of other participants currently typing here,
 *   from the server's `typing:start`/`typing:stop` broadcasts. Each entry
 *   also self-clears after a few seconds in case a "stop" event is lost
 *   (e.g. the other tab crashed instead of closing cleanly).
 */
export function useTypingIndicator(conversationId: string) {
  const token = useAuthStore((s) => s.token)
  const [typingUserIds, setTypingUserIds] = useState<string[]>([])
  const staleTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map(),
  )
  const stopTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isCurrentlyTyping = useRef(false)

  useEffect(() => {
    if (!token) return
    const socket = getSocket(token)

    const clearStaleTimer = (userId: string) => {
      const existing = staleTimers.current.get(userId)
      if (existing) clearTimeout(existing)
      staleTimers.current.delete(userId)
    }

    const onStart = (payload: TypingPayload) => {
      if (payload.conversationId !== conversationId) return
      setTypingUserIds((prev) =>
        prev.includes(payload.userId) ? prev : [...prev, payload.userId],
      )
      clearStaleTimer(payload.userId)
      staleTimers.current.set(
        payload.userId,
        setTimeout(() => {
          setTypingUserIds((prev) => prev.filter((id) => id !== payload.userId))
        }, TYPING_STALE_TIMEOUT_MS),
      )
    }

    const onStop = (payload: TypingPayload) => {
      if (payload.conversationId !== conversationId) return
      clearStaleTimer(payload.userId)
      setTypingUserIds((prev) => prev.filter((id) => id !== payload.userId))
    }

    socket.on('typing:start', onStart)
    socket.on('typing:stop', onStop)

    return () => {
      socket.off('typing:start', onStart)
      socket.off('typing:stop', onStop)
      // eslint-disable-next-line react-hooks/exhaustive-deps -- staleTimers
      // is a plain Map ref (not a DOM node), so reading it here is safe.
      const timers = staleTimers.current
      timers.forEach(clearTimeout)
      timers.clear()
    }
  }, [token, conversationId])

  // Reset local typing state whenever the open conversation changes.
  useEffect(() => {
    setTypingUserIds([])
    isCurrentlyTyping.current = false
    if (stopTimer.current) clearTimeout(stopTimer.current)
  }, [conversationId])

  const notifyTyping = useCallback(() => {
    if (!token) return
    const socket = getSocket(token)

    if (!isCurrentlyTyping.current) {
      isCurrentlyTyping.current = true
      socket.emit('typing:start', { conversationId })
    }

    if (stopTimer.current) clearTimeout(stopTimer.current)
    stopTimer.current = setTimeout(() => {
      isCurrentlyTyping.current = false
      socket.emit('typing:stop', { conversationId })
    }, TYPING_STOP_DELAY_MS)
  }, [token, conversationId])

  const stopTypingNow = useCallback(() => {
    if (!token || !isCurrentlyTyping.current) return
    if (stopTimer.current) clearTimeout(stopTimer.current)
    isCurrentlyTyping.current = false
    getSocket(token).emit('typing:stop', { conversationId })
  }, [token, conversationId])

  return { typingUserIds, notifyTyping, stopTypingNow }
}
