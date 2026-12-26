'use client'

import { useActionState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Send } from 'lucide-react'
import { addCommentAction } from '@/app/actions/posts'
import { Button } from '@/components/ui/button'

export function AnswerForm({ postId }: { postId: string }) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [state, formAction, pending] = useActionState(addCommentAction, {})
  const lastHandled = useRef(state)

  useEffect(() => {
    if (state.ok && lastHandled.current !== state) {
      lastHandled.current = state
      formRef.current?.reset()
      router.refresh()
    }
  }, [state, router])

  return (
    <form
      ref={formRef}
      action={formAction}
      className="rounded-[20px] border border-line bg-surface p-5 sm:p-6"
    >
      <input type="hidden" name="postId" value={postId} />
      <label htmlFor="answer-content" className="font-display text-lg font-bold text-ink">
        Your answer
      </label>
      <p className="mt-1 text-sm text-ink-soft">
        Share what you have seen work. Details like cost, office names, and timelines help a lot.
      </p>
      <textarea
        id="answer-content"
        name="content"
        rows={4}
        minLength={2}
        maxLength={2000}
        required
        placeholder="If this happened to me, I would…"
        aria-describedby="answer-help"
        className="mt-4 w-full resize-y rounded-2xl border border-line bg-background/60 px-4 py-3 text-[15px] leading-relaxed text-ink placeholder:text-muted focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/20"
      />
      <p id="answer-help" className="mt-2 text-xs text-muted">
        Never include phone numbers, bank account numbers, BVNs, or home addresses.
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div aria-live="polite" className="min-h-5 text-sm">
          {state.error && (
            <span role="alert" className="font-medium text-danger">
              {state.error}
            </span>
          )}
          {state.ok && state.notice && <span className="font-medium text-brand">{state.notice}</span>}
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
          {pending ? 'Posting…' : 'Post answer'}
        </Button>
      </div>
    </form>
  )
}
