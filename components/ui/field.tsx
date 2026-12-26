import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export const fieldInputClass =
  'h-12 w-full rounded-2xl border border-line bg-surface px-4 text-[15px] text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20'

type FieldProps = {
  id: string
  label: string
  hint?: ReactNode
  children: ReactNode
  className?: string
}

export function Field({ id, label, hint, children, className }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-bold text-ink">
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs leading-relaxed text-muted">
          {hint}
        </p>
      )}
    </div>
  )
}

export function FormAlert({
  tone = 'error',
  children,
  className,
}: {
  tone?: 'error' | 'notice'
  children: ReactNode
  className?: string
}) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-2xl border px-4 py-3 text-sm font-medium',
        tone === 'error' ? 'border-danger/20 bg-danger/5 text-danger' : 'border-brand/20 bg-brand-soft text-brand-strong',
        className,
      )}
    >
      {children}
    </div>
  )
}
