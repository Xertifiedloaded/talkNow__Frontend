'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import useSWRInfinite from 'swr/infinite'
import { Check, Loader2, MessageCircleQuestion, RotateCcw, Search, X } from 'lucide-react'
import { FeedSkeleton } from '@/components/community/feed-skeleton'
import { PostCard } from '@/components/community/post-card'
import { buttonVariants } from '@/components/ui/button'
import { CATEGORIES, isCategory } from '@/lib/categories'
import { FEED_PAGE_SIZE, type FeedPost, type FeedResult } from '@/lib/types'
import { cn } from '@/lib/utils'

type FeedClientProps = {
  initialCategory: string
  initialSearch: string
  initialData: {
    posts: FeedPost[]
    pagination: { page: number; limit: number; total: number; totalPages: number }
  }
  counts: Record<string, number>
}

async function fetchFeed(url: string): Promise<FeedResult> {
  const response = await fetch(url)
  if (!response.ok) {
    let message = 'The community feed is unavailable right now.'
    try {
      const body = (await response.json()) as { message?: string }
      if (body.message) message = body.message
    } catch {
      // keep the default message
    }
    throw new Error(message)
  }
  return (await response.json()) as FeedResult
}

const RULES = ['Ask one clear question', 'No phone numbers or account details', 'Disagree with the idea, not the person']

export function FeedClient({ initialCategory, initialSearch, initialData, counts }: FeedClientProps) {
  const [category, setCategory] = useState(() => (isCategory(initialCategory) ? initialCategory : ''))
  const [query, setQuery] = useState(initialSearch)
  const [debouncedQuery, setDebouncedQuery] = useState(initialSearch.trim())

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300)
    return () => clearTimeout(timer)
  }, [query])

  const getKey = (pageIndex: number, previousPageData: FeedResult | null) => {
    if (previousPageData && previousPageData.pagination.page >= previousPageData.pagination.totalPages) return null
    const params = new URLSearchParams({ page: String(pageIndex + 1), limit: String(FEED_PAGE_SIZE) })
    if (category) params.set('category', category)
    if (debouncedQuery) params.set('search', debouncedQuery)
    return `/api/posts?${params.toString()}`
  }

  const { data, error, isLoading, isValidating, size, setSize, mutate } = useSWRInfinite<FeedResult>(getKey, fetchFeed, {
    fallbackData: [initialData],
    revalidateFirstPage: false,
    revalidateOnFocus: false,
    revalidateOnMount: false,
    keepPreviousData: true,
  })

  useEffect(() => {
    setSize(1)
  }, [category, debouncedQuery, setSize])

  useEffect(() => {
    const params = new URLSearchParams()
    if (category) params.set('category', category)
    if (debouncedQuery) params.set('search', debouncedQuery)
    const search = params.toString()
    window.history.replaceState(null, '', search ? `/community?${search}` : '/community')
  }, [category, debouncedQuery])

  const posts = useMemo(() => (data ? data.flatMap(page => page.posts) : []), [data])
  const total = data?.[0]?.pagination.total ?? 0
  const lastPage = data?.[data.length - 1]
  const hasMore = Boolean(lastPage && lastPage.pagination.page < lastPage.pagination.totalPages)
  const loadingMore = isValidating && size > (data?.length ?? 1)
  const hasFilters = Boolean(category || query.trim())
  const totalQuestions = useMemo(
    () => Object.values(counts).reduce((sum, value) => sum + value, 0),
    [counts],
  )

  function clearFilters() {
    setCategory('')
    setQuery('')
    setDebouncedQuery('')
  }

  return (
    <>
      <aside className="hidden lg:block">
        <nav aria-label="Filter by category" className="sticky top-24 space-y-1">
          <p className="px-3 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-muted">Categories</p>
          <button
            type="button"
            onClick={() => setCategory('')}
            aria-pressed={category === ''}
            className={cn(
              'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors',
              category === '' ? 'bg-brand text-surface' : 'text-ink-soft hover:bg-brand-soft hover:text-ink',
            )}
          >
            <span>All questions</span>
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-[11px] font-bold',
                category === '' ? 'bg-surface/20 text-surface' : 'bg-surface text-muted',
              )}
            >
              {totalQuestions}
            </span>
          </button>
          {CATEGORIES.map(option => {
            const active = category === option
            return (
              <button
                key={option}
                type="button"
                onClick={() => setCategory(option)}
                aria-pressed={active}
                className={cn(
                  'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors',
                  active ? 'bg-brand text-surface' : 'text-ink-soft hover:bg-brand-soft hover:text-ink',
                )}
              >
                <span className="truncate">{option}</span>
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[11px] font-bold',
                    active ? 'bg-surface/20 text-surface' : 'bg-surface text-muted',
                  )}
                >
                  {counts[option] ?? 0}
                </span>
              </button>
            )
          })}
        </nav>
      </aside>

      <div className="min-w-0">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search questions — rent, transfers, NIN, jobs…"
            aria-label="Search questions"
            className="h-12 w-full rounded-full border border-line bg-surface pl-11 pr-11 text-sm text-ink shadow-sm shadow-pine/5 placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-brand-soft hover:text-ink"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1 lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[{ value: '', label: 'All' }, ...CATEGORIES.map(option => ({ value: option, label: option }))].map(option => {
            const active = category === option.value
            return (
              <button
                key={option.value || 'all'}
                type="button"
                onClick={() => setCategory(option.value)}
                aria-pressed={active}
                className={cn(
                  'shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-colors',
                  active
                    ? 'border-brand bg-brand text-surface'
                    : 'border-line bg-surface text-ink-soft hover:border-brand/40 hover:text-brand',
                )}
              >
                {option.label}
              </button>
            )
          })}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-sm text-muted" aria-live="polite">
            {isValidating && posts.length > 0 ? (
              'Updating results…'
            ) : (
              <>
                <span className="font-semibold text-ink">{total}</span> {total === 1 ? 'question' : 'questions'}
                {category && (
                  <>
                    {' '}
                    in <span className="font-semibold text-ink">{category}</span>
                  </>
                )}
                {debouncedQuery && (
                  <>
                    {' '}
                    matching <span className="font-semibold text-ink">“{debouncedQuery}”</span>
                  </>
                )}
              </>
            )}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="shrink-0 rounded-full px-2 py-1 text-xs font-bold text-brand transition-colors hover:bg-brand-soft"
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="mt-4">
          {error && posts.length === 0 ? (
            <div className="rounded-[20px] border border-danger/20 bg-surface p-8 text-center">
              <p className="font-display text-lg font-bold text-ink">We couldn&apos;t load the feed</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">{error.message}</p>
              <button
                type="button"
                onClick={() => mutate()}
                className={cn(buttonVariants({ variant: 'secondary', size: 'sm' }), 'mt-5')}
              >
                <RotateCcw aria-hidden="true" />
                Try again
              </button>
            </div>
          ) : isLoading && posts.length === 0 ? (
            <div aria-label="Loading questions">
              <FeedSkeleton count={3} />
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-[20px] border border-dashed border-line bg-surface px-6 py-12 text-center">
              <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
                <MessageCircleQuestion className="size-6" aria-hidden="true" />
              </span>
              <p className="mt-4 font-display text-xl font-bold text-ink">Nothing here yet</p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
                {hasFilters
                  ? 'No questions match those filters. Try a different word, or ask it yourself and let the community answer.'
                  : 'Be the first to ask something. Someone out there probably needs the same answer.'}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {hasFilters && (
                  <button type="button" onClick={clearFilters} className={buttonVariants({ variant: 'secondary', size: 'sm' })}>
                    Clear filters
                  </button>
                )}
                <Link href="/ask" className={buttonVariants({ size: 'sm' })}>
                  Ask a question
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className={cn('space-y-4 transition-opacity', isValidating && 'opacity-70')}>
                {posts.map(post => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>

              <div className="mt-7 flex flex-col items-center gap-2">
                {hasMore ? (
                  <button
                    type="button"
                    onClick={() => setSize(size + 1)}
                    disabled={loadingMore}
                    className={cn(buttonVariants({ variant: 'secondary', size: 'md' }), 'min-w-40')}
                  >
                    {loadingMore ? (
                      <>
                        <Loader2 className="animate-spin" aria-hidden="true" />
                        Loading…
                      </>
                    ) : (
                      'Show more questions'
                    )}
                  </button>
                ) : (
                  <p className="text-xs font-medium text-muted">
                    You&apos;ve reached the end — {total} {total === 1 ? 'question' : 'questions'} in total.
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <aside className="hidden xl:flex xl:flex-col xl:gap-5">
        <div className="rounded-[20px] border border-brand/15 bg-brand-soft p-5">
          <p className="font-display text-lg font-extrabold text-ink">Got a question of your own?</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            You don&apos;t need the perfect words. Just say what happened.
          </p>
          <Link href="/ask" className={cn(buttonVariants({ size: 'sm' }), 'mt-4 w-full')}>
            Ask the community
          </Link>
        </div>

        <div className="rounded-[20px] border border-line bg-surface p-5">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">House rules</p>
          <ul className="mt-4 space-y-3">
            {RULES.map(rule => (
              <li key={rule} className="flex gap-2.5 text-sm leading-snug text-ink-soft">
                <Check className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                {rule}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </>
  )
}
