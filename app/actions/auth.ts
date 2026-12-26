'use server'

import { redirect } from 'next/navigation'
import { endSession, safeNextPath, startSession } from '@/lib/auth'
import {
  issuePasswordReset,
  loginWithPassword,
  registerUser,
  resetPassword,
} from '@/lib/auth-service'
import { serverOrigin } from '@/lib/origin'

export type AuthState = { error?: string; notice?: string; resetPath?: string }

function readText(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

export async function registerAction(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const next = safeNextPath(formData.get('next'))
  const result = await registerUser({
    name: readText(formData, 'name'),
    email: readText(formData, 'email'),
    password: readText(formData, 'password'),
  })
  if (!result.ok) return { error: result.error }

  await startSession(result.userId)
  redirect(next)
}

export async function loginAction(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const next = safeNextPath(formData.get('next'))
  const result = await loginWithPassword({
    email: readText(formData, 'email'),
    password: readText(formData, 'password'),
  })
  if (!result.ok) return { error: result.error }

  await startSession(result.userId)
  redirect(next)
}

export async function logoutAction(): Promise<void> {
  await endSession()
  redirect('/')
}

export async function forgotPasswordAction(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const origin = await serverOrigin({ preferConfigured: true })
  const result = await issuePasswordReset(readText(formData, 'email'), origin)
  if (!result.ok) return { error: result.error }

  return { notice: result.notice, resetPath: result.devPath }
}

export async function resetPasswordAction(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const result = await resetPassword({
    token: readText(formData, 'token'),
    password: readText(formData, 'password'),
  })
  if (!result.ok) return { error: result.error }

  redirect('/login?reset=1')
}
