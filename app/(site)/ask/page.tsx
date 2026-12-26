import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { Check, ShieldCheck } from 'lucide-react'
import { AskForm } from '@/components/ask/ask-form'
import { getCurrentUser } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Ask a question',
  description: 'Ask the WhatNow community for practical answers from people who have been there.',
}

const CHECKLIST = [
  'Search first — someone may have asked something similar.',
  'Include what you have already tried, and what it cost.',
  'Leave out your full name, phone number, and account details.',
]

export default async function AskPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/login?next=/ask')

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-brand">
          <span className="h-px w-6 bg-brand" aria-hidden="true" />
          Ask the community
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-[2.75rem]">
          What do you need to figure out?
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-soft">
          You don&apos;t need perfect words. Describe what is happening and someone who has been through it will
          answer.
        </p>
      </div>

      <div className="mt-9 grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <AskForm />

        <aside className="space-y-5">
          <div className="rounded-[20px] border border-line bg-surface p-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Before you post</p>
            <ul className="mt-4 space-y-3">
              {CHECKLIST.map(item => (
                <li key={item} className="flex gap-2.5 text-sm leading-snug text-ink-soft">
                  <Check className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[20px] border border-brand/15 bg-brand-soft p-5">
            <ShieldCheck className="size-5 text-brand" aria-hidden="true" />
            <p className="mt-3 font-display text-base font-extrabold text-ink">Answers are moderated</p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              Community hosts review answers to remove scams, abuse, and personal contact details.
            </p>
          </div>

          <p className="px-1 text-xs leading-relaxed text-muted">
            Posting as <span className="font-semibold text-ink">{user.name}</span>. Your name appears next to the
            question; your email stays private.
          </p>
        </aside>
      </div>
    </div>
  )
}
