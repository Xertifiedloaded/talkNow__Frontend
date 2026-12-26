import Link from 'next/link'
import type { Metadata } from 'next'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'

export const metadata: Metadata = {
  title: 'Reset password',
  description: 'Choose a new password for your WhatNow account.',
}

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string }>
}

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const { token } = await searchParams

  if (!token || typeof token !== 'string' || token.length > 200) {
    return (
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.4rem]">
          This reset link is incomplete
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
          The link is missing its reset token. Request a fresh link and use the newest one.
        </p>
        <Link
          href="/forgot-password"
          className="mt-6 inline-flex text-sm font-bold text-brand transition-colors hover:text-brand-strong"
        >
          Request a new reset link
        </Link>
      </div>
    )
  }

  return <ResetPasswordForm token={token} />
}
