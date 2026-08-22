'use client'

import { useState } from 'react'
import { Crown, UserMinus, UserPlus, Pencil, Check } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Avatar } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  useAddParticipants,
  usePromoteAdmin,
  useRemoveParticipant,
  useRenameGroup,
} from '@/hooks/use-group-actions'
import { useSearchUsers } from '@/hooks/use-search-users'
import type { Conversation } from '@/types'

export function GroupInfoDialog({
  open,
  onClose,
  conversation,
  currentUserId,
}: {
  open: boolean
  onClose: () => void
  conversation: Conversation
  currentUserId?: string
}) {
  const isAdmin = conversation.admins?.includes(currentUserId ?? '') ?? false
  const [renaming, setRenaming] = useState(false)
  const [name, setName] = useState(conversation.name ?? '')
  const [addQuery, setAddQuery] = useState('')

  const rename = useRenameGroup(conversation.id)
  const promote = usePromoteAdmin(conversation.id)
  const remove = useRemoveParticipant(conversation.id)
  const add = useAddParticipants(conversation.id)
  const { data: results } = useSearchUsers(addQuery)

  const existingIds = new Set(conversation.participants.map((p) => p.id))

  return (
    <Dialog open={open} onClose={onClose} title="Group info">
      <div className="mb-4 flex items-center gap-3">
        <Avatar name={conversation.name ?? 'Group'} size="lg" />
        {renaming ? (
          <div className="flex flex-1 items-center gap-2">
            <Input value={name} onChange={(e) => setName(e.target.value)} />
            <Button
              size="icon"
              onClick={() => {
                rename.mutate(name)
                setRenaming(false)
              }}
              aria-label="Save name"
            >
              <Check className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-between">
            <p className="font-display text-lg text-paper-50">
              {conversation.name}
            </p>
            {isAdmin && (
              <button
                onClick={() => setRenaming(true)}
                aria-label="Rename group"
                className="rounded-full p-1.5 text-paper-200/50 hover:bg-ink-700 hover:text-paper-50"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-paper-200/40">
        {conversation.participants.length} members
      </p>
      <div className="max-h-40 space-y-1 overflow-y-auto">
        {conversation.participants.map((p) => {
          const memberIsAdmin = conversation.admins?.includes(p.id)
          return (
            <div
              key={p.id}
              className="flex items-center gap-2.5 rounded-lg px-2 py-1.5"
            >
              <Avatar name={p.name} size="sm" />
              <span className="flex-1 text-sm text-paper-50">{p.name}</span>
              {memberIsAdmin && (
                <Crown
                  className="h-3.5 w-3.5 text-signal-400"
                  aria-label="Admin"
                />
              )}
              {isAdmin && !memberIsAdmin && p.id !== currentUserId && (
                <button
                  onClick={() => promote.mutate(p.id)}
                  className="text-[10px] font-medium text-wire-500 hover:underline"
                >
                  Make admin
                </button>
              )}
              {(isAdmin || p.id === currentUserId) && (
                <button
                  onClick={() => remove.mutate(p.id)}
                  aria-label={
                    p.id === currentUserId ? 'Leave group' : 'Remove member'
                  }
                  className="rounded-full p-1 text-paper-200/40 hover:bg-danger-500/20 hover:text-danger-400"
                >
                  <UserMinus className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )
        })}
      </div>

      {isAdmin && (
        <div className="mt-4 border-t border-ink-700 pt-3">
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-paper-200/40">
            <UserPlus className="h-3.5 w-3.5" /> Add members
          </p>
          <Input
            placeholder="Search by name or phone"
            value={addQuery}
            onChange={(e) => setAddQuery(e.target.value)}
          />
          <div className="mt-1.5 max-h-32 space-y-1 overflow-y-auto">
            {results
              ?.filter((u) => !existingIds.has(u.id))
              .map((u) => (
                <button
                  key={u.id}
                  onClick={() => {
                    add.mutate([u.id])
                    setAddQuery('')
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-ink-700"
                >
                  <Avatar name={u.name} size="sm" />
                  <span className="text-sm text-paper-50">{u.name}</span>
                </button>
              ))}
          </div>
        </div>
      )}
    </Dialog>
  )
}
