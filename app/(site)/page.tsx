import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Check, MessageCircle } from 'lucide-react'
import { Avatar, HostBadge } from '@/components/avatar'
import { buttonVariants } from '@/components/ui/button'
import { CATEGORIES } from '@/lib/categories'
import { timeAgo } from '@/lib/format'
import { communityCounts, listFeed } from '@/lib/posts'

const STEPS = [
  {
    title: 'Ask plainly',
    body: 'Say what happened and what you have already tried. Add a photo or a document if it helps people understand.',
  },
  {
    title: 'Get real answers',
    body: 'Members who have been through it reply with what worked, what it cost, and what to avoid. Mark the answers that helped.',
  },
  {
    title: 'Pass it on',
    body: 'Answer someone else\u2019s question. A short reply can save a stranger money, time, or a whole lot of stress.',
  },
]

export default async function LandingPage() {
  const { posts } = await listFeed({ limit: 3 })
  const counts = await communityCounts()

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pb-24 lg:pt-20">
          <div>
            <p
              className="animate-rise inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-ink-soft"
              style={{ animationDelay: '0ms' }}
            >
              <span className="size-2 rounded-full bg-gold" aria-hidden="true" />
              A community for life&apos;s next steps
            </p>

            <h1
              className="animate-rise mt-6 font-display text-[2.85rem] font-extrabold leading-[0.97] tracking-[-0.035em] text-ink sm:text-6xl lg:text-[3.55rem] xl:text-[4.2rem]"
              style={{ animationDelay: '70ms' }}
            >
              When you&apos;re stuck,
              <br />
              <span className="text-brand">start here.</span>
            </h1>

            <p
              className="animate-rise mt-6 max-w-xl text-lg leading-relaxed text-ink-soft"
              style={{ animationDelay: '140ms' }}
            >
              Ask the question you have been searching at midnight. Get practical answers from Nigerians who have
              already been through it — no jargon, no judgment.
            </p>

            <div
              className="animate-rise mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
              style={{ animationDelay: '210ms' }}
            >
              <Link href="/register" className={buttonVariants({ size: 'lg' })}>
                Join the community
                <ArrowUpRight aria-hidden="true" />
              </Link>
              <Link href="/community" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
                See what people are asking
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>

            <ul
              className="animate-rise mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted"
              style={{ animationDelay: '280ms' }}
            >
              {[
                'Free to join',
                'Moderated answers',
                'Real experience only',
              ].map(item => (
                <li key={item} className="inline-flex items-center gap-2">
                  <Check className="size-4 text-brand" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="animate-rise relative mx-auto w-full max-w-lg lg:max-w-none" style={{ animationDelay: '160ms' }}>
            <div
              aria-hidden="true"
              className="absolute -right-3 top-8 hidden h-[86%] w-[82%] rotate-3 rounded-[28px] bg-gold sm:block"
            />
            <div
              aria-hidden="true"
              className="absolute -left-3 bottom-4 hidden h-[64%] w-[72%] -rotate-2 rounded-[28px] bg-pine sm:block"
            />

            <div className="relative rounded-[28px] border border-line bg-surface p-5 shadow-2xl shadow-pine/15 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="inline-flex items-center gap-2 text-sm font-bold text-ink">
                  <span className="live-dot size-2.5 rounded-full bg-brand" aria-hidden="true" />
                  Right now on WhatNow
                </p>
                <span className="rounded-full bg-background px-3 py-1 text-xs font-semibold text-muted">
                  {counts.questions} questions
                </span>
              </div>

              <ul className="mt-5 space-y-3">
                {posts.map(post => (
                  <li key={post.id}>
                    <Link
                      href={`/questions/${post.id}`}
                      className="group block rounded-2xl border border-line/80 bg-background/60 p-4 transition-colors hover:border-brand/40 hover:bg-brand-soft/50"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-brand">
                          {post.category}
                        </span>
                        <time className="text-xs text-muted" dateTime={post.createdAt}>
                          {timeAgo(post.createdAt)}
                        </time>
                      </div>
                      <p className="mt-2 font-display text-[15px] font-bold leading-snug text-ink transition-colors group-hover:text-brand">
                        {post.title}
                      </p>
                      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <Avatar name={post.author.name} size="sm" className="size-6 text-[10px]" />
                          {post.author.name}
                          {post.author.role === 'admin' && <HostBadge />}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-ink-soft">
                          <MessageCircle className="size-3.5" aria-hidden="true" />
                          {post.commentCount} {post.commentCount === 1 ? 'answer' : 'answers'}
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>

              <Link
                href="/community"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand transition-colors hover:text-brand-strong"
              >
                Browse the full community
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Browse by category" className="border-y border-line bg-surface/70">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 py-6 sm:px-8 lg:flex-row lg:items-center lg:gap-8">
          <p className="shrink-0 text-xs font-bold uppercase tracking-[0.18em] text-muted">What people ask about</p>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(category => (
              <Link
                key={category}
                href={`/community?category=${encodeURIComponent(category)}`}
                className="rounded-full border border-line bg-surface px-4 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:border-brand hover:text-brand"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">How it works</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.6rem] sm:leading-[1.05]">
            From stuck to sorted in three steps.
          </h2>
        </div>

        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <span
                aria-hidden="true"
                className="inline-flex size-11 items-center justify-center rounded-full bg-brand-soft font-display text-sm font-extrabold text-brand"
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-5 font-display text-xl font-bold text-ink">{step.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-pine text-paper">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.35fr_1fr] lg:items-center lg:py-20">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">Your turn</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-surface sm:text-5xl">
              Somebody has already solved what you&apos;re stuck on.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-paper/75">
              Or you might be the one holding the answer. Either way, the community works better with you in it.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link href="/register" className={buttonVariants({ variant: 'gold', size: 'lg' })}>
              Join the community
              <ArrowUpRight aria-hidden="true" />
            </Link>
            <Link href="/community" className={buttonVariants({ variant: 'outlineLight', size: 'lg' })}>
              Browse questions
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
