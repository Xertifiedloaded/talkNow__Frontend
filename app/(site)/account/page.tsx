import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowUpRight, LogOut, MessageCircle, ShieldCheck, ThumbsUp } from 'lucide-react'
import { logoutAction } from '@/app/actions/auth'
import { Avatar, HostBadge } from '@/components/avatar'
import { buttonVariants } from '@/components/ui/button'
import { getCurrentUser } from '@/lib/auth'
import { formatDate, timeAgo } from '@/lib/format'
import { listUserPosts, userAnswerCount } from '@/lib/posts'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Your account',
  description: 'Manage your WhatNow account and revisit the questions you have asked.',
}

export default async function AccountPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/login?next=/account')

  const posts = await listUserPosts(user.id)
  const answers = await userAnswerCount(user.id)

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-brand">
          <span className="h-px w-6 bg-brand" aria-hidden="true" />
          Your account
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-[2.75rem]">
          Hello, {user.name.split(' ')[0]}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-soft">
          Revisit your questions, see who answered, and jump back into the conversation.
        </p>
      </div>

      <div className="mt-9 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section aria-labelledby="your-questions">
          <div className="flex items-center gap-3">
            <h2 id="your-questions" className="font-display text-2xl font-extrabold tracking-tight text-ink">
              Your questions
            </h2>
            <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-bold text-brand">{posts.length}</span>
          </div>

          {posts.length === 0 ? (
            <div className="mt-5 rounded-[20px] border border-dashed border-line bg-surface px-6 py-10 text-center">
              <p className="font-display text-lg font-bold text-ink">You haven&apos;t asked anything yet</p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
                The question you are too embarrassed to ask is probably the one someone else needs answered too.
              </p>
              <Link href="/ask" className={cn(buttonVariants({ size: 'md' }), 'mt-5')}>
                Ask your first question
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {posts.map(post => (
                <li key={post.id}>
                  <Link
                    href={`/questions/${post.id}`}
                    className="group block rounded-[20px] border border-line bg-surface p-5 transition-all duration-200 hover:border-brand/35 hover:shadow-lg hover:shadow-pine/5"
                  >
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted">
                      <span className="rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-bold text-brand">
                        {post.category}
                      </span>
                      <time dateTime={post.createdAt}>{timeAgo(post.createdAt)}</time>
                    </div>
                    <p className="mt-2.5 font-display text-lg font-bold leading-snug text-ink transition-colors group-hover:text-brand">
                      {post.title}
                    </p>
                    <div className="mt-3 flex items-center gap-4 text-sm text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <MessageCircle className="size-4" aria-hidden="true" />
                        <span className="font-semibold text-ink-soft">{post.commentCount}</span> answers
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <ThumbsUp className="size-4" aria-hidden="true" />
                        <span className="font-semibold text-ink-soft">{post.helpfulCount}</span> helpful
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[20px] border border-line bg-surface p-5">
            <div className="flex items-center gap-3">
              <Avatar name={user.name} size="lg" />
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-display text-lg font-extrabold text-ink">
                  {user.name}
                  {user.role === 'admin' && <HostBadge />}
                </p>
                <p className="truncate text-xs text-muted">{user.email}</p>
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-background/70 p-3">
                <dt className="text-xs text-muted">Questions asked</dt>
                <dd className="mt-0.5 font-display text-xl font-extrabold text-ink">{posts.length}</dd>
              </div>
              <div className="rounded-2xl bg-background/70 p-3">
                <dt className="text-xs text-muted">Answers given</dt>
                <dd className="mt-0.5 font-display text-xl font-extrabold text-ink">{answers}</dd>
              </div>
            </dl>

            <p className="mt-4 text-xs leading-relaxed text-muted">
              {user.role === 'admin' ? 'Community host' : 'Member'} · joined {formatDate(user.createdAt)}. Your email
              is never shown on your public posts.
            </p>

            <div className="mt-5 flex flex-col gap-2">
              <Link href="/ask" className={cn(buttonVariants({ size: 'md' }), 'w-full')}>
                Ask a question
                <ArrowUpRight aria-hidden="true" />
              </Link>
              {user.role === 'admin' && (
                <Link href="/admin" className={cn(buttonVariants({ variant: 'secondary', size: 'md' }), 'w-full')}>
                  <ShieldCheck aria-hidden="true" />
                  Open admin console
                </Link>
              )}
              <form action={logoutAction}>
                <button type="submit" className={cn(buttonVariants({ variant: 'ghost', size: 'md' }), 'w-full')}>
                  <LogOut aria-hidden="true" />
                  Log out
                </button>
              </form>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
