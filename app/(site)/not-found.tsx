import Link from 'next/link'
import { ArrowRight, SearchX } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-20 sm:px-8 lg:py-28">
      <div className="rounded-[28px] border border-line bg-surface p-8 text-center sm:p-12">
        <p className="font-display text-6xl font-extrabold tracking-tight text-brand sm:text-7xl">404</p>
        <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          This question has moved on
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-ink-soft">
          The page you were looking for may have been removed, or the link might be old. The community is still
          right where you left it.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/community" className={buttonVariants({ size: 'lg' })}>
            Browse the community
            <ArrowRight aria-hidden="true" />
          </Link>
          <Link href="/" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
            <SearchX aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </div>
    </div>
  )
}
