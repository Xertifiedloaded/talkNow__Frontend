export function FeedSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="rounded-[20px] border border-line bg-surface p-6">
          <div className="h-5 w-28 animate-pulse rounded-full bg-brand-soft" />
          <div className="mt-4 h-6 w-4/5 animate-pulse rounded-lg bg-line/70" />
          <div className="mt-3 h-4 w-full animate-pulse rounded bg-line/60" />
          <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-line/60" />
          <div className="mt-6 flex items-center gap-3">
            <div className="size-8 animate-pulse rounded-full bg-line/70" />
            <div className="h-4 w-28 animate-pulse rounded bg-line/60" />
          </div>
        </div>
      ))}
    </div>
  )
}
