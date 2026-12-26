'use client'

import { useActionState } from 'react'
import { Loader2, Sparkles } from 'lucide-react'
import { runModerationAction } from '@/app/actions/admin'
import { Button } from '@/components/ui/button'
import { FormAlert } from '@/components/ui/field'
import type { ModerationOutcome } from '@/lib/types'
import { cn } from '@/lib/utils'

const ACTION_STYLES: Record<ModerationOutcome['action'], { label: string; className: string }> = {
  keep: { label: 'Kept', className: 'bg-brand-soft text-brand' },
  sanitize: { label: 'Sanitised', className: 'bg-gold-soft text-ink' },
  hide: { label: 'Hidden', className: 'bg-danger/10 text-danger' },
}

export function ModerationRunner({ pendingCount }: { pendingCount: number }) {
  const [state, formAction, pending] = useActionState(runModerationAction, {})
  const flagged = state.summary ? state.summary.outcomes.filter(outcome => outcome.action !== 'keep') : []
  const keptCount = state.summary ? state.summary.outcomes.length - flagged.length : 0

  return (
    <form action={formAction}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-extrabold tracking-tight text-ink">Answer moderation scan</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
            Reviews new answers, strips contact details and spam, and hides abusive or fraudulent replies. Uses AI
            Gateway when connected, with built-in rules as a fallback.
          </p>
        </div>
        <span
          className={cn(
            'shrink-0 rounded-full px-3 py-1 text-xs font-bold',
            pendingCount > 0 ? 'bg-gold-soft text-ink' : 'bg-brand-soft text-brand',
          )}
        >
          {pendingCount > 0 ? `${pendingCount} waiting` : 'All reviewed'}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Sparkles aria-hidden="true" />}
          {pending ? 'Scanning answers…' : 'Run moderation scan'}
        </Button>
        <span className="text-xs text-muted">Reviews up to 20 new answers per run.</span>
      </div>

      {state.error && <FormAlert className="mt-4">{state.error}</FormAlert>}

      {state.summary && (
        <div className="mt-5 rounded-2xl border border-line bg-background/60 p-4" role="status" aria-live="polite">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <p className="font-display text-base font-extrabold text-ink">Scan complete</p>
            <p className="text-sm text-ink-soft">
              Reviewed <span className="font-bold text-ink">{state.summary.scanned}</span> · changed{' '}
              <span className="font-bold text-ink">{state.summary.changed}</span>
            </p>
            <span className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-bold text-ink-soft ring-1 ring-line sm:ml-auto">
              {state.summary.engine === 'ai' ? 'AI Gateway' : 'Built-in rules'}
            </span>
          </div>

          {state.summary.engine === 'rules' && state.summary.scanned > 0 && (
            <p className="mt-2 text-xs leading-relaxed text-muted">
              AI Gateway is not connected in this environment, so the built-in rules engine reviewed these answers
              instead. Connect AI Gateway to switch the scan to the language model automatically.
            </p>
          )}

          {state.summary.outcomes.length === 0 ? (
            <p className="mt-2 text-sm text-ink-soft">There were no new answers waiting for review.</p>
          ) : flagged.length === 0 ? (
            <p className="mt-3 text-sm text-ink-soft">
              No problems found — all {keptCount} {keptCount === 1 ? 'answer was' : 'answers were'} kept as written.
            </p>
          ) : (
            <>
              <ul className="mt-3 space-y-2">
                {flagged.map(outcome => {
                  const style = ACTION_STYLES[outcome.action]
                  return (
                    <li
                      key={outcome.commentId}
                      className="flex flex-col gap-1 rounded-xl border border-line bg-surface px-3 py-2.5 sm:flex-row sm:items-start sm:gap-3"
                    >
                      <span
                        className={cn(
                          'w-fit shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold sm:mt-0.5',
                          style.className,
                        )}
                      >
                        {style.label}
                      </span>
                      <p className="text-sm leading-snug text-ink-soft">
                        <span className="font-semibold text-ink">{outcome.author}:</span> {outcome.reason}
                      </p>
                    </li>
                  )
                })}
              </ul>
              {keptCount > 0 && (
                <p className="mt-3 text-xs text-muted">
                  {keptCount} more {keptCount === 1 ? 'answer was' : 'answers were'} kept as written.
                </p>
              )}
            </>
          )}
        </div>
      )}
    </form>
  )
}
