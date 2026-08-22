import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, id, ...props }, ref) => (
    <div className="w-full">
      <input
        ref={ref}
        id={id}
        className={cn(
          'h-11 w-full rounded-xl border bg-ink-900 px-4 text-sm text-paper-50 placeholder:text-paper-200/40',
          'focus:outline-none focus:ring-2 focus:ring-signal-400/70',
          error ? 'border-danger-500' : 'border-ink-600',
          className,
        )}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-danger-400">
          {error}
        </p>
      )}
    </div>
  ),
)
Input.displayName = 'Input'
