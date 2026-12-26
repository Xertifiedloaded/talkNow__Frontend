'use client'

import { useEffect, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ThumbsUp } from 'lucide-react'
import { toggleReactionAction } from '@/app/actions/posts'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type ReactionButtonProps = {
  targetType: 'post' | 'comment'
  targetId: string
  initialCount: number
  initialActive: boolean
  isAuthenticated: boolean
  nextPath: string
  size?: 'sm' | 'md'
}

export function ReactionButton({
  targetType,
  targetId,
  initialCount,
  initialActive,
  isAuthenticated,
  nextPath,
  size = 'sm',
}: ReactionButtonProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [state, setState] = useState({ count: initialCount, active: initialActive })
  const [error, setError] = useState('')

  useEffect(() => {
    setState({ count: initialCount, active: initialActive })
  }, [initialCount, initialActive])

  if (!isAuthenticated) {
    return (
      <Link
        href={`/login?next=${encodeURIComponent(nextPath)}`}
        className={buttonVariants({ variant: 'secondary', size })}
        aria-label="Log in to mark this as helpful"
      >
        <ThumbsUp aria-hidden="true" />
        Helpful{initialCount > 0 ? ` · ${initialCount}` : ''}
      </Link>
    )
  }

  function toggle() {
    if (pending) return
    setError('')
    const previous = state
    const optimistic = {
      count: Math.max(0, state.count + (state.active ? -1 : 1)),
      active: !state.active,
    }
    setState(optimistic)

    startTransition(async () => {
      try {
        const result = await toggleReactionAction({ targetType, targetId, kind: 'helpful' })
        if (!result.ok) {
          setState(previous)
          setError(result.error)
          return
        }
        setState({ count: result.count, active: result.active })
        router.refresh()
      } catch {
        setState(previous)
        setError('Could not save that reaction. Please try again.')
      }
    })
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={state.active}
        disabled={pending}
        className={cn(
          buttonVariants({ variant: state.active ? 'primary' : 'secondary', size }),
          'disabled:opacity-80',
        )}
      >
        <ThumbsUp aria-hidden="true" className={cn(state.active && 'fill-current')} />
        {state.active ? 'Marked helpful' : 'Helpful'}
        {state.count > 0 && (
          <span
            className={cn(
              'ml-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none',
              state.active ? 'bg-surface/20 text-surface' : 'bg-background text-ink-soft',
            )}
          >
            {state.count}
          </span>
        )}
      </button>
      {error && (
        <span role="alert" className="text-xs font-medium text-danger">
          {error}
        </span>
      )}
    </span>
  )
}
