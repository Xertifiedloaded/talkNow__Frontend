'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/community', label: 'Community' },
  { href: '/ask', label: 'Ask a question' },
]

function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/'
  if (href === '/community') return pathname.startsWith('/community') || pathname.startsWith('/questions')
  return pathname.startsWith(href)
}

export function NavLinks({ className }: { className?: string }) {
  const pathname = usePathname()

  return (
    <nav aria-label="Main" className={className}>
      {LINKS.map(link => {
        const active = isActive(pathname, link.href)
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'rounded-full px-4 py-2 text-sm font-semibold transition-colors',
              active ? 'bg-brand-soft text-brand' : 'text-ink-soft hover:bg-brand-soft/60 hover:text-ink',
            )}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
