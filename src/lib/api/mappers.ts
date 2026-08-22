import type { Conversation, Message, User } from '@/types'

/**
 * Raw shapes as returned by the live API (Mongo-style `_id`, a single
 * `participant` on direct threads vs. a `participants` array on groups).
 * Nothing outside this file and the `*.api.ts` modules should ever see
 * these — everything else in the app works with the normalized domain
 * types in `lib/types`.
 */
export interface RawUser {
  _id: string
  name: string
  phone: string
}

interface RawLastMessage {
  text: string
  sender: string
  createdAt: string
}

interface RawConversationBase {
  _id: string
  updatedAt: string
  lastMessage?: RawLastMessage | null
}

export interface RawDirectConversation extends RawConversationBase {
  type: 'direct'
  participant: RawUser
}

export interface RawGroupConversation extends RawConversationBase {
  type: 'group'
  name: string
  createdBy: string
  admins: string[]
  participants: RawUser[]
}

export type RawConversation = RawDirectConversation | RawGroupConversation

export interface RawMessage {
  _id: string
  conversation: string
  sender: string
  text: string
  createdAt: string
}

export function toMessage(raw: RawMessage): Message {
  return {
    id: raw._id,
    conversationId: raw.conversation,
    senderId: raw.sender,
    text: raw.text,
    createdAt: raw.createdAt,
  }
}

export function oldestMessageId(messages: Message[]): string | undefined {
  if (messages.length === 0) return undefined
  return messages.reduce((oldest, m) =>
    new Date(m.createdAt) < new Date(oldest.createdAt) ? m : oldest,
  ).id
}
export function toUser(raw: RawUser): User {
  return { id: raw._id, name: raw.name, phone: raw.phone }
}

export function toConversation(raw: RawConversation): Conversation {
  const lastMessage = raw.lastMessage
    ? {
        text: raw.lastMessage.text,
        senderId: raw.lastMessage.sender,
        createdAt: raw.lastMessage.createdAt,
      }
    : null

  if (raw.type === 'group') {
    return {
      id: raw._id,
      type: 'group',
      name: raw.name,
      admins: raw.admins,
      participants: raw.participants.map(toUser),
      lastMessage,
      updatedAt: raw.updatedAt,
    }
  }

  return {
    id: raw._id,
    type: 'direct',
    name: null,

    participants: [toUser(raw.participant)],
    lastMessage,
    updatedAt: raw.updatedAt,
  }
}

export function unwrap<T>(payload: T | { data: T }): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data
  }
  return payload as T
}
