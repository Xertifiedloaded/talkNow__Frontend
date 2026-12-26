import Link from 'next/link'
import { MessageCircle, ThumbsUp } from 'lucide-react'
import { Avatar, HostBadge } from '@/components/avatar'
import { timeAgo } from '@/lib/format'
import type { FeedPost } from '@/lib/types'

function excerpt(text: string, length = 170): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > length ? `${clean.slice(0, length).trimEnd()}…` : clean
}

export function PostCard({ post }: { post: FeedPost }) {
  return (
    <article className="group relative rounded-card border border-line bg-surface p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/35 hover:shadow-lg hover:shadow-pine/5 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-brand sm:p-6">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted">
        <span className="rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-bold text-brand">{post.category}</span>
        <time dateTime={post.createdAt}>{timeAgo(post.createdAt)}</time>
      </div>

      <h3 className="mt-3 font-display text-[1.1rem] font-bold leading-snug text-ink sm:text-xl">
        <Link
          href={`/questions/${post.id}`}
          className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none"
        >
          {post.title}
        </Link>
      </h3>

      <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{excerpt(post.content)}</p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft">
          <Avatar name={post.author.name} size="sm" />
          <span className="max-w-40 truncate">{post.author.name}</span>
          {post.author.role === 'admin' && <HostBadge />}
        </span>

        <span className="inline-flex items-center gap-4 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <MessageCircle className="size-4" aria-hidden="true" />
            <span className="sr-only">Answers:</span>
            <span className="font-semibold text-ink-soft">{post.commentCount}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ThumbsUp className="size-4" aria-hidden="true" />
            <span className="sr-only">Marked helpful:</span>
            <span className="font-semibold text-ink-soft">{post.helpfulCount}</span>
          </span>
        </span>
      </div>
    </article>
  )
}
