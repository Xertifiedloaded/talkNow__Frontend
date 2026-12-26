import Link from 'next/link'
import { ShieldCheck } from 'lucide-react'
import { Avatar } from '@/components/avatar'
import { Logo } from '@/components/logo'
import { NavLinks } from '@/components/nav-links'
import { buttonVariants } from '@/components/ui/button'
import { logoutAction } from '@/app/actions/auth'
import type { SessionUser } from '@/lib/types'

export function SiteHeader({ user }: { user: SessionUser | null }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-5 sm:gap-4 sm:px-8">
        <Logo />

        <NavLinks className="hidden items-center gap-1 md:flex" />

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {user ? (
            <>
              {user.role === 'admin' && (
                <Link
                  href="/admin"
                  className="hidden items-center gap-1.5 rounded-full bg-gold-soft px-3 py-1.5 text-xs font-bold text-ink transition-colors hover:bg-gold sm:inline-flex"
                >
                  <ShieldCheck className="size-3.5" aria-hidden="true" />
                  Admin
                </Link>
              )}
              <Link
                href="/account"
                className="hidden items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-colors hover:bg-brand-soft sm:inline-flex"
              >
                <Avatar name={user.name} size="sm" />
                <span className="max-w-28 truncate text-sm font-semibold text-ink">{user.name}</span>
              </Link>
              <form action={logoutAction}>
                <button type="submit" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'px-2.5 sm:px-4' })}>
                Log in
              </Link>
              <Link href="/register" className={buttonVariants({ size: 'sm', className: 'px-3 sm:px-4' })}>
                <span className="sm:hidden">Join</span>
                <span className="hidden sm:inline">Join WhatNow</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
