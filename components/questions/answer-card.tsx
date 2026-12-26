import { Trash2 } from 'lucide-react'
import { deleteCommentAction } from '@/app/actions/posts'
import { Avatar, HostBadge } from '@/components/avatar'
import { ConfirmActionButton } from '@/components/questions/confirm-action-button'
import { ReactionButton } from '@/components/questions/reaction-button'
import { timeAgo } from '@/lib/format'
import type { Answer } from '@/lib/types'

type AnswerCardProps = {
  answer: Answer
  postId: string
  viewerId: string | null
  viewerIsAdmin: boolean
}

export function AnswerCard({ answer, postId, viewerId, viewerIsAdmin }: AnswerCardProps) {
  const canManage = viewerId !== null && (viewerId === answer.author.id || viewerIsAdmin)

  return (
    <article className="rounded-[20px] border border-line bg-surface p-5 sm:p-6">
      <header className="flex items-center gap-3">
        <Avatar name={answer.author.name} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
            {answer.author.name}
            {answer.author.role === 'admin' && <HostBadge />}
          </p>
          <p className="text-xs text-muted">
            <time dateTime={answer.createdAt}>{timeAgo(answer.createdAt)}</time>
            {answer.edited && <span> · edited</span>}
          </p>
        </div>
      </header>

      <p className="mt-4 whitespace-pre-line break-words text-[15px] leading-relaxed text-ink-soft">{answer.content}</p>

      <footer className="mt-5 flex flex-wrap items-start gap-2">
        <ReactionButton
          targetType="comment"
          targetId={answer.id}
          initialCount={answer.helpfulCount}
          initialActive={answer.helpfulActive}
          isAuthenticated={viewerId !== null}
          nextPath={`/questions/${postId}`}
        />
        {canManage && (
          <ConfirmActionButton
            action={deleteCommentAction.bind(null, answer.id)}
            confirmMessage="Delete this answer? This cannot be undone."
            label="Delete"
            pendingLabel="Deleting…"
            icon={<Trash2 aria-hidden="true" />}
            variant="subtleDanger"
            size="sm"
            refreshOnSuccess
          />
        )}
      </footer>
    </article>
  )
}
