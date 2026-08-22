import type { ReactNode } from 'react'

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-8 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-ink-800 text-signal-400">
        {icon}
      </div>
      <h3 className="font-display text-lg text-paper-50">{title}</h3>
      <p className="max-w-xs text-sm text-paper-200/60">{description}</p>
      {action}
    </div>
  )
}
