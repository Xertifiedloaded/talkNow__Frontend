import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { OtpLoginForm } from '@/components/auth/otp-login-form'
import { getCurrentUser, safeNextPath } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Log in with a code',
  description: 'Get a one-time sign-in code by email for your WhatNow account.',
}

type LoginCodePageProps = {
  searchParams: Promise<{ next?: string }>
}

export default async function LoginCodePage({ searchParams }: LoginCodePageProps) {
  const params = await searchParams
  const next = safeNextPath(params.next)

  if (await getCurrentUser()) redirect(next)

  return <OtpLoginForm next={next} />
}
