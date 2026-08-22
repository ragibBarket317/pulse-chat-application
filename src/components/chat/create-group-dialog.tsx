'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Check, Loader2, Search } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/ui/avatar'
import { useSearchUsers } from '@/hooks/use-search-users'
import { useCreateGroup } from '@/hooks/use-start-conversation'
import {
  createGroupSchema,
  type CreateGroupFormValues,
} from '@/validators/group.schema'
import type { User } from '@/types'

export function CreateGroupDialog({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<User[]>([])
  const { data: results, isLoading } = useSearchUsers(query)
  const createGroup = useCreateGroup()
  const router = useRouter()

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm<CreateGroupFormValues>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: { name: '', participantIds: [] },
  })

  const toggle = (user: User) => {
    const next = selected.some((u) => u.id === user.id)
      ? selected.filter((u) => u.id !== user.id)
      : [...selected, user]
    setSelected(next)
    setValue(
      'participantIds',
      next.map((u) => u.id),
      { shouldValidate: true },
    )
  }

  const onSubmit = handleSubmit(async (values) => {
    const conversation = await createGroup.mutateAsync(values)
    reset()
    setSelected([])
    setQuery('')
    onClose()
    router.push(`/app/c/${conversation.id}`)
  })

  return (
    <Dialog open={open} onClose={onClose} title="Create a group">
      <form onSubmit={onSubmit} className="space-y-3">
        <Input
          placeholder="Group name"
          {...register('name')}
          error={errors.name?.message}
        />

        {selected.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {selected.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => toggle(u)}
                className="flex items-center gap-1.5 rounded-full bg-wire-500/20 px-2.5 py-1 text-xs text-wire-500"
              >
                {u.name} <span className="text-wire-500/60">×</span>
              </button>
            ))}
          </div>
        )}

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-paper-200/40" />
          <Input
            placeholder="Add people"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        {errors.participantIds && (
          <p className="text-xs text-danger-400">
            {errors.participantIds.message}
          </p>
        )}

        <div className="max-h-48 space-y-1 overflow-y-auto">
          {isLoading && (
            <div className="flex justify-center py-4">
              <Loader2 className="h-4 w-4 animate-spin text-paper-200/50" />
            </div>
          )}
          {results
            ?.filter((u) => !selected.some((s) => s.id === u.id))
            .map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={() => toggle(user)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-ink-700"
              >
                <Avatar name={user.name} size="sm" />
                <span className="flex-1 text-sm text-paper-50">
                  {user.name}
                </span>
                {selected.some((s) => s.id === user.id) && (
                  <Check className="h-4 w-4 text-signal-400" />
                )}
              </button>
            ))}
        </div>

        <Button
          type="submit"
          className="w-full"
          isLoading={createGroup.isPending}
        >
          Create group
        </Button>
        {createGroup.isError && (
          <p className="text-center text-xs text-danger-400">
            Couldn&apos;t create the group. Please try again.
          </p>
        )}
      </form>
    </Dialog>
  )
}
