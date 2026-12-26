'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, MessagesSquare, Plus, UserRound } from 'lucide-react'
import { cn } from '@/lib/utils'

type Tab = {
  href: string
  label: string
  icon: typeof Home
  emphasis?: boolean
}

function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/'
  if (href === '/community') return pathname.startsWith('/community') || pathname.startsWith('/questions')
  return pathname.startsWith(href)
}

export function MobileTabBar({ accountHref }: { accountHref: string }) {
  const pathname = usePathname()
  const tabs: Tab[] = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/community', label: 'Community', icon: MessagesSquare },
    { href: '/ask', label: 'Ask', icon: Plus, emphasis: true },
    { href: accountHref, label: 'Account', icon: UserRound },
  ]

  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="grid grid-cols-4">
        {tabs.map(tab => {
          const active = isActive(pathname, tab.href)
          const Icon = tab.icon
          if (tab.emphasis) {
            return (
              <li key={tab.label} className="flex justify-center">
                <Link
                  href={tab.href}
                  className="-mt-5 flex flex-col items-center gap-1 rounded-2xl px-3 pb-1"
                  aria-current={active ? 'page' : undefined}
                >
                  <span
                    className={cn(
                      'flex size-11 items-center justify-center rounded-full bg-brand text-surface shadow-lg shadow-brand/30 ring-4 ring-background transition-colors',
                      active && 'bg-brand-strong',
                    )}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className={cn('text-[11px] font-semibold', active ? 'text-brand' : 'text-ink-soft')}>
                    {tab.label}
                  </span>
                </Link>
              </li>
            )
          }
          return (
            <li key={tab.label}>
              <Link
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center gap-1 px-2 pb-2 pt-2.5 text-[11px] font-semibold transition-colors',
                  active ? 'text-brand' : 'text-ink-soft',
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
                {tab.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
