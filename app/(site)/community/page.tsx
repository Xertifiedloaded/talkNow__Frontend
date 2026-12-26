import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowUpRight } from 'lucide-react'
import { FeedClient } from '@/components/community/feed-client'
import { buttonVariants } from '@/components/ui/button'
import { isCategory } from '@/lib/categories'
import { FEED_PAGE_SIZE, categoryCounts, listFeed } from '@/lib/posts'

export const metadata: Metadata = {
  title: 'Community questions',
  description: 'Browse real questions and practical answers from the WhatNow community.',
}

type CommunityPageProps = {
  searchParams: Promise<{ category?: string; search?: string }>
}

export default async function CommunityPage({ searchParams }: CommunityPageProps) {
  const params = await searchParams
  const category = isCategory(params.category) ? params.category : ''
  const search = (params.search ?? '').trim().slice(0, 80)

  const initialData = await listFeed({ category, search, page: 1, limit: FEED_PAGE_SIZE })
  const counts = await categoryCounts()

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-brand">
            <span className="h-px w-6 bg-brand" aria-hidden="true" />
            Community
          </p>
          <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-[2.75rem]">
            What&apos;s on people&apos;s minds
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-soft">
            Real questions from members, and answers from people who have already been through it.
          </p>
        </div>
        <Link href="/ask" className={buttonVariants({ size: 'md' })}>
          Ask a question
          <ArrowUpRight aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-9 grid gap-8 lg:grid-cols-[216px_minmax(0,1fr)] xl:grid-cols-[216px_minmax(0,1fr)_264px]">
        <FeedClient
          initialCategory={category}
          initialSearch={search}
          initialData={initialData}
          counts={counts}
        />
      </div>
    </div>
  )
}
