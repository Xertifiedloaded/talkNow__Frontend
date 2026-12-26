import Link from 'next/link'
import { Check } from 'lucide-react'
import { Logo } from '@/components/logo'

const POINTS = [
  'Ask anything — money, rent, jobs, paperwork, health, transport.',
  'Read answers from members who have actually been through it.',
  'Contribute what you know. Someone needs your experience.',
]

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-pine p-10 text-paper lg:flex xl:p-14">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -right-8 select-none font-display text-[26rem] font-extrabold leading-none text-surface/[0.04]"
        >
          ?
        </span>

        <div className="relative">
          <Logo tone="light" href="/" />
        </div>

        <div className="relative max-w-md">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">WhatNow community</p>
          <p className="mt-4 font-display text-[2.65rem] font-extrabold leading-[1.03] tracking-tight text-surface">
            Nobody knows everything. Together we know enough.
          </p>
          <ul className="mt-8 space-y-3.5">
            {POINTS.map(point => (
              <li key={point} className="flex gap-3 text-sm leading-relaxed text-paper/80">
                <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-paper/55">Questions, answered by people who have been there.</p>
      </aside>

      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between lg:hidden">
          <Logo />
          <Link href="/community" className="text-sm font-semibold text-ink-soft transition-colors hover:text-brand">
            Browse questions
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md">{children}</div>
        </div>

        <p className="text-center text-xs text-muted lg:hidden">
          Questions, answered by people who have been there.
        </p>
      </div>
    </div>
  )
}
