import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { LoginForm } from '@/components/auth/login-form'
import { getCurrentUser, safeNextPath } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Log in',
  description: 'Log in to WhatNow to ask questions, answer others, and follow your answers.',
}

const OAUTH_ERRORS: Record<string, string> = {
  'google-config': 'Google sign-in is not set up yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to enable it.',
  google: 'Google sign-in could not be completed. Please try again.',
  account: 'This account is not available. Contact a community host for help.',
}

type LoginPageProps = {
  searchParams: Promise<{ next?: string; reset?: string; error?: string }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams
  const next = safeNextPath(params.next)

  if (await getCurrentUser()) redirect(next)

  return (
    <LoginForm
      next={next}
      resetNotice={
        params.reset === '1' ? 'Your password has been updated. Log in with your new password.' : undefined
      }
      oauthError={params.error ? OAUTH_ERRORS[params.error] : undefined}
    />
  )
}
