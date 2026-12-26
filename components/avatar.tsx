import { initials } from '@/lib/format'
import { cn } from '@/lib/utils'

const SIZES = {
  sm: 'size-8 text-[11px]',
  md: 'size-10 text-xs',
  lg: 'size-12 text-sm',
} as const

type AvatarProps = {
  name: string
  size?: keyof typeof SIZES
  className?: string
}

export function Avatar({ name, size = 'md', className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-brand-soft font-display font-bold tracking-wide text-brand ring-1 ring-brand/10',
        SIZES[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  )
}

export function HostBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink',
        className,
      )}
    >
      Host
    </span>
  )
}
