import Link from 'next/link'
import { Logo } from '@/components/logo'

const COLUMNS = [
  {
    title: 'Community',
    links: [
      { href: '/community', label: 'Browse questions' },
      { href: '/ask', label: 'Ask a question' },
      { href: '/community?category=Housing', label: 'Housing' },
      { href: '/community?category=Money+%26+Banking', label: 'Money & Banking' },
    ],
  },
  {
    title: 'Your account',
    links: [
      { href: '/register', label: 'Join WhatNow' },
      { href: '/login', label: 'Log in' },
      { href: '/account', label: 'Your questions' },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="bg-pine text-paper">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo tone="light" />
          <p className="mt-4 text-sm leading-relaxed text-paper/70">
            A community for the questions that do not fit in a search box. Ask plainly, get answers from people who
            have been there, and pass on what you learn.
          </p>
        </div>
        {COLUMNS.map(column => (
          <div key={column.title}>
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold">{column.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {column.links.map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-paper/75 transition-colors hover:text-surface">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-surface/10">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-5 pb-20 pt-5 text-xs text-paper/55 sm:flex-row sm:items-center sm:justify-between sm:px-8 md:pb-5">
          <p>WhatNow — questions, answered by people who have been there.</p>
          <p>Be kind. Be specific. Be useful.</p>
        </div>
      </div>
    </footer>
  )
}
