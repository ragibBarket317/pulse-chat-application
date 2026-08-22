import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { OUTBOX_STORAGE_KEY } from '@/constants'
import type { Message, MessageStatus } from '@/types'

/**
 * BONUS FEATURE — Offline outbox.
 *
 * If you send a message while offline (or the request fails), it doesn't
 * just vanish or throw a dead-end error. It's kept here, persisted to
 * localStorage, rendered inline in the thread with a "sending"/"failed"
 * badge, and automatically retried the moment the browser comes back
 * online (see useOutboxSync). A failed message can also be retried or
 * discarded by hand. This survives a full page reload.
 */
interface OutboxEntry {
  clientId: string
  conversationId: string
  text: string
  createdAt: string
  status: MessageStatus
}

interface OutboxState {
  entries: OutboxEntry[]
  enqueue: (entry: OutboxEntry) => void
  updateStatus: (clientId: string, status: MessageStatus) => void
  remove: (clientId: string) => void
  entriesFor: (conversationId: string) => OutboxEntry[]
}

export const useOutboxStore = create<OutboxState>()(
  persist(
    (set, get) => ({
      entries: [],
      enqueue: (entry) =>
        set((state) => ({ entries: [...state.entries, entry] })),
      updateStatus: (clientId, status) =>
        set((state) => ({
          entries: state.entries.map((e) =>
            e.clientId === clientId ? { ...e, status } : e,
          ),
        })),
      remove: (clientId) =>
        set((state) => ({
          entries: state.entries.filter((e) => e.clientId !== clientId),
        })),
      entriesFor: (conversationId) =>
        get().entries.filter((e) => e.conversationId === conversationId),
    }),
    { name: OUTBOX_STORAGE_KEY },
  ),
)

export function outboxEntryToMessage(
  entry: OutboxEntry,
  senderId: string,
): Message {
  return {
    id: entry.clientId,
    conversationId: entry.conversationId,
    senderId,
    text: entry.text,
    createdAt: entry.createdAt,
    status: entry.status,
  }
}

export type { OutboxEntry }
