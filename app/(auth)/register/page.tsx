import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { RegisterForm } from '@/components/auth/register-form'
import { getCurrentUser, safeNextPath } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Join WhatNow',
  description: 'Create a free WhatNow account to ask questions and share what you know.',
}

type RegisterPageProps = {
  searchParams: Promise<{ next?: string }>
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = await searchParams
  const next = safeNextPath(params.next)

  if (await getCurrentUser()) redirect(next)

  return <RegisterForm next={next} />
}
