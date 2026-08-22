'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Loader2 } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Avatar } from '@/components/ui/avatar'
import { useSearchUsers } from '@/hooks/use-search-users'
import { useStartConversation } from '@/hooks/use-start-conversation'
import type { User } from '@/types'

export function NewConversationDialog({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const { data: users, isLoading, isError } = useSearchUsers(query)
  const startConversation = useStartConversation()
  const router = useRouter()

  const handleSelect = async (user: User) => {
    const conversation = await startConversation.mutateAsync(user)
    onClose()
    setQuery('')
    router.push(`/app/c/${conversation.id}`)
  }

  return (
    <Dialog open={open} onClose={onClose} title="New conversation">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-paper-200/40" />
        <Input
          autoFocus
          placeholder="Search by name or phone number"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="mt-3 max-h-72 space-y-1 overflow-y-auto">
        {isLoading && (
          <div className="flex justify-center py-6 text-paper-200/50">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        )}
        {isError && (
          <p className="py-4 text-center text-sm text-danger-400">
            Couldn&apos;t search right now. Try again.
          </p>
        )}
        {!isLoading && query.trim() && users?.length === 0 && (
          <p className="py-4 text-center text-sm text-paper-200/50">
            No one matches &quot;{query}&quot;
          </p>
        )}
        {users?.map((user) => (
          <button
            key={user.id}
            onClick={() => handleSelect(user)}
            disabled={startConversation.isPending}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-ink-700 disabled:opacity-50"
          >
            <Avatar name={user.name} size="sm" />
            <div>
              <p className="text-sm font-medium text-paper-50">{user.name}</p>
              <p className="text-xs text-paper-200/50">{user.phone}</p>
            </div>
          </button>
        ))}
      </div>
    </Dialog>
  )
}
