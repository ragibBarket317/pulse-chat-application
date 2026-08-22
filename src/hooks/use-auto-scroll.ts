'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import { AUTO_SCROLL_THRESHOLD_PX } from '@/constants'

interface UseAutoScrollResult {
  containerRef: RefObject<HTMLDivElement>
  isAtBottom: boolean
  scrollToBottom: (behavior?: ScrollBehavior) => void
}

export function useAutoScroll(
  dependency: unknown,
  itemCount: number,
): UseAutoScrollResult {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isAtBottom, setIsAtBottom] = useState(true)
  const previousCount = useRef(itemCount)

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    const el = containerRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior })
  }

  // Track whether the user is parked near the bottom.
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const onScroll = () => {
      const distanceFromBottom =
        el.scrollHeight - el.scrollTop - el.clientHeight
      setIsAtBottom(distanceFromBottom < AUTO_SCROLL_THRESHOLD_PX)
    }

    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  // New content: only follow it down if we were already at the bottom.
  useEffect(() => {
    const grew = itemCount > previousCount.current
    previousCount.current = itemCount
    if (grew && isAtBottom) {
      scrollToBottom(itemCount - previousCount.current > 5 ? 'auto' : 'smooth')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dependency, itemCount])

  // Jump to bottom (no animation) the first time a conversation opens.
  useEffect(() => {
    scrollToBottom('auto')
    setIsAtBottom(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dependency])

  return { containerRef, isAtBottom, scrollToBottom }
}
