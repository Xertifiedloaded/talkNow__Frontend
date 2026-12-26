'use client'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function GoogleButton({ next, label = 'Continue with Google' }: { next: string; label?: string }) {
  const href = `/api/auth/google?next=${encodeURIComponent(next)}`

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    // The preview runs inside a cross-site iframe where Google refuses to render,
    // so run the OAuth flow in a top-level tab when embedded.
    if (window.self !== window.top) {
      event.preventDefault()
      window.open(href, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <a
      href={href}
      onClick={handleClick}
      className={cn(buttonVariants({ variant: 'secondary', size: 'lg' }), 'w-full font-semibold')}
    >
      <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.86c2.26-2.09 3.58-5.17 3.58-8.85z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.86-3c-1.08.72-2.45 1.16-4.08 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A12 12 0 0 0 12 24z"
        />
        <path
          fill="#FBBC05"
          d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29A12 12 0 0 0 0 12c0 1.94.47 3.77 1.29 5.38l3.98-3.09z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
        />
      </svg>
      {label}
    </a>
  )
}

export function AuthDivider() {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px flex-1 bg-line" aria-hidden="true" />
      <span className="text-xs font-bold uppercase tracking-[0.14em] text-muted">or</span>
      <span className="h-px flex-1 bg-line" aria-hidden="true" />
    </div>
  )
}
