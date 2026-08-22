import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/utils/cn'

export function ChatPanelSkeleton() {
  const widths = ['w-40', 'w-56', 'w-32', 'w-48', 'w-28', 'w-52']
  return (
    <div className="flex-1 space-y-4 overflow-hidden px-6 py-6">
      {widths.map((w, i) => (
        <div
          key={i}
          className={cn('flex', i % 2 === 0 ? 'justify-start' : 'justify-end')}
        >
          <Skeleton className={cn('h-9 rounded-chat', w)} />
        </div>
      ))}
    </div>
  )
}
