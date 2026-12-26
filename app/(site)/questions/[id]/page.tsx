import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { Check, MessageCircleQuestion, Trash2 } from 'lucide-react'
import { deletePostAction } from '@/app/actions/posts'
import { Avatar, HostBadge } from '@/components/avatar'
import { AnswerCard } from '@/components/questions/answer-card'
import { AnswerForm } from '@/components/questions/answer-form'
import { ConfirmActionButton } from '@/components/questions/confirm-action-button'
import { ReactionButton } from '@/components/questions/reaction-button'
import { buttonVariants } from '@/components/ui/button'
import { getCurrentUser } from '@/lib/auth'
import { formatDate, readingTime, timeAgo } from '@/lib/format'
import { getPostDetail, listAnswers } from '@/lib/posts'
import { cn } from '@/lib/utils'

type QuestionPageProps = { params: Promise<{ id: string }> }

const TIPS = [
  'Answer from experience: what you did, and how it turned out.',
  'Be specific — offices, costs, and timelines help a lot.',
  'Never post phone numbers, account numbers, or BVNs.',
]

export async function generateMetadata({ params }: QuestionPageProps): Promise<Metadata> {
  const { id } = await params
  const post = await getPostDetail(id)
  if (!post) return { title: 'Question not found' }
  return {
    title: post.title,
    description: post.content.replace(/\s+/g, ' ').slice(0, 155),
  }
}

export default async function QuestionPage({ params }: QuestionPageProps) {
  const { id } = await params
  const user = await getCurrentUser()
  const post = await getPostDetail(id, user?.id)
  if (!post) notFound()

  const answers = await listAnswers(id, user?.id)
  const canManagePost = Boolean(user && (user.id === post.author.id || user.role === 'admin'))
  const loginHref = `/login?next=${encodeURIComponent(`/questions/${post.id}`)}`

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:py-12">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
          <li>
            <Link href="/community" className="transition-colors hover:text-brand">
              Community
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={`/community?category=${encodeURIComponent(post.category)}`}
              className="transition-colors hover:text-brand"
            >
              {post.category}
            </Link>
          </li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_296px]">
        <div className="min-w-0">
          <article className="rounded-[24px] border border-line bg-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted">
              <span className="rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-bold text-brand">
                {post.category}
              </span>
              <time dateTime={post.createdAt}>{timeAgo(post.createdAt)}</time>
              <span aria-hidden="true">·</span>
              <span>{readingTime(post.content)}</span>
            </div>

            <h1 className="mt-4 font-display text-[1.75rem] font-extrabold leading-[1.12] tracking-tight text-ink sm:text-4xl">
              {post.title}
            </h1>

            <div className="mt-5 flex items-center gap-3">
              <Avatar name={post.author.name} />
              <div>
                <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                  {post.author.name}
                  {post.author.role === 'admin' && <HostBadge />}
                </p>
                <p className="text-xs text-muted">asked on {formatDate(post.createdAt)}</p>
              </div>
            </div>

            <p className="mt-6 whitespace-pre-line break-words text-[1.0625rem] leading-relaxed text-ink-soft">
              {post.content}
            </p>

            {post.images.length > 0 && (
              <div className={cn('mt-6 grid gap-3', post.images.length > 1 ? 'sm:grid-cols-2' : 'grid-cols-1')}>
                {post.images.map(image => (
                  <a
                    key={image.id}
                    href={image.url}
                    target="_blank"
                    rel="noreferrer"
                    className="overflow-hidden rounded-2xl border border-line bg-background"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image.url}
                      alt={`Image attached to the question: ${post.title}`}
                      loading="lazy"
                      className="h-auto max-h-[420px] w-full object-cover"
                    />
                  </a>
                ))}
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-start gap-3 border-t border-line pt-5">
              <ReactionButton
                targetType="post"
                targetId={post.id}
                initialCount={post.helpfulCount}
                initialActive={post.helpfulActive}
                isAuthenticated={Boolean(user)}
                nextPath={`/questions/${post.id}`}
                size="md"
              />
              {canManagePost && (
                <ConfirmActionButton
                  action={deletePostAction.bind(null, post.id)}
                  confirmMessage="Delete this question? Its answers will disappear from the community too."
                  label="Delete question"
                  pendingLabel="Deleting…"
                  icon={<Trash2 aria-hidden="true" />}
                  size="md"
                />
              )}
            </div>
          </article>

          <section aria-labelledby="answers-heading" className="mt-10">
            <div className="flex items-center gap-3">
              <h2 id="answers-heading" className="font-display text-2xl font-extrabold tracking-tight text-ink">
                Answers
              </h2>
              <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-bold text-brand">
                {answers.length}
              </span>
            </div>

            {answers.length === 0 ? (
              <div className="mt-5 rounded-[20px] border border-dashed border-line bg-surface px-6 py-10 text-center">
                <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <MessageCircleQuestion className="size-6" aria-hidden="true" />
                </span>
                <p className="mt-4 font-display text-lg font-bold text-ink">No answers yet</p>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
                  If you have dealt with this before, you could be the first person to help.
                </p>
              </div>
            ) : (
              <ol className="mt-5 space-y-4">
                {answers.map(answer => (
                  <li key={answer.id}>
                    <AnswerCard
                      answer={answer}
                      postId={post.id}
                      viewerId={user?.id ?? null}
                      viewerIsAdmin={user?.role === 'admin'}
                    />
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section aria-labelledby="answer-form-heading" className="mt-10">
            <h2 id="answer-form-heading" className="sr-only">
              Write an answer
            </h2>
            {user ? (
              <AnswerForm postId={post.id} />
            ) : (
              <div className="flex flex-col gap-4 rounded-[20px] bg-pine p-6 text-paper sm:flex-row sm:items-center sm:justify-between sm:p-7">
                <div>
                  <p className="font-display text-xl font-extrabold text-surface">Have an answer?</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-paper/75">
                    Log in to reply. It takes less than a minute to join.
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-3">
                  <Link href={loginHref} className={buttonVariants({ variant: 'gold', size: 'md' })}>
                    Log in to answer
                  </Link>
                  <Link href="/register" className={buttonVariants({ variant: 'outlineLight', size: 'md' })}>
                    Join
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[20px] border border-line bg-surface p-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">How to give a great answer</p>
            <ul className="mt-4 space-y-3">
              {TIPS.map(tip => (
                <li key={tip} className="flex gap-2.5 text-sm leading-snug text-ink-soft">
                  <Check className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[20px] bg-pine p-5 text-paper">
            <p className="font-display text-lg font-extrabold text-surface">Stuck on something similar?</p>
            <p className="mt-2 text-sm leading-relaxed text-paper/75">
              Ask your own version. The details make the difference.
            </p>
            <Link href="/ask" className={cn(buttonVariants({ variant: 'gold', size: 'sm' }), 'mt-4 w-full')}>
              Ask a question
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
