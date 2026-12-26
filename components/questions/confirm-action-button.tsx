'use client'

import { useState, useTransition, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ActionState } from '@/lib/types'

type ConfirmActionButtonProps = {
  action: () => Promise<ActionState | void>
  confirmMessage: string
  label: string
  pendingLabel?: string
  icon?: ReactNode
  variant?: 'danger' | 'subtleDanger'
  size?: 'sm' | 'md'
  refreshOnSuccess?: boolean
}

function isRedirectError(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === 'object' &&
      'digest' in error &&
      String((error as { digest?: unknown }).digest).includes('NEXT_REDIRECT'),
  )
}

export function ConfirmActionButton({
  action,
  confirmMessage,
  label,
  pendingLabel = 'Working…',
  icon,
  variant = 'danger',
  size = 'sm',
  refreshOnSuccess = false,
}: ConfirmActionButtonProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')

  function handleClick() {
    if (pending) return
    if (!window.confirm(confirmMessage)) return
    setError('')

    startTransition(async () => {
      try {
        const result = await action()
        if (result && result.error) {
          setError(result.error)
          return
        }
        if (refreshOnSuccess) router.refresh()
      } catch (caught) {
        if (isRedirectError(caught)) return
        setError('Something went wrong. Please try again.')
      }
    })
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button variant={variant} size={size} onClick={handleClick} disabled={pending} aria-busy={pending}>
        {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : icon}
        {pending ? pendingLabel : label}
      </Button>
      {error && (
        <span role="alert" className="text-xs font-medium text-danger">
          {error}
        </span>
      )}
    </span>
  )
}
