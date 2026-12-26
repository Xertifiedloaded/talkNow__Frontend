import Link from 'next/link'
import { cn } from '@/lib/utils'

type LogoProps = {
  className?: string
  tone?: 'dark' | 'light'
  href?: string
}

export function Logo({ className, tone = 'dark', href = '/' }: LogoProps) {
  return (
    <Link
      href={href}
      aria-label="WhatNow home"
      className={cn('group inline-flex shrink-0 items-center gap-2.5 rounded-full', className)}
    >
      <span className="relative inline-flex size-9 items-center justify-center rounded-[11px] bg-brand font-display text-lg font-extrabold leading-none text-surface transition-transform duration-200 group-hover:-rotate-6">
        ?
        <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-gold ring-2 ring-background" />
      </span>
      <span
        className={cn(
          'font-display text-[1.35rem] font-extrabold tracking-[-0.03em]',
          tone === 'light' ? 'text-surface' : 'text-ink',
        )}
      >
        WhatNow<span className="text-gold">.</span>
      </span>
    </Link>
  )
}
