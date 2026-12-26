'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { getCurrentUser } from '@/lib/auth'
import { rateLimitMessage } from '@/lib/rate-limit'
import { setUserRole, setUserStatus } from '@/lib/admin'
import { runModerationScan } from '@/lib/moderation'
import type { ActionState, ModerationSummary } from '@/lib/types'

export type ModerationActionState = { error?: string; summary?: ModerationSummary }

export async function runModerationAction(
  _previous: ModerationActionState,
  _formData?: FormData,
): Promise<ModerationActionState> {
  const user = await getCurrentUser()
  if (!user || user.role !== 'admin') return { error: 'Administrator access is required.' }

  const limited = await rateLimitMessage(`moderation:${user.id}`, 6, 60 * 1000)
  if (limited) return { error: limited }

  try {
    const summary = await runModerationScan(user.id)
    revalidatePath('/admin')
    revalidatePath('/community')
    return { summary }
  } catch (error) {
    console.error('[v0] moderation scan failed:', error)
    return { error: 'The moderation scan could not be completed right now. Check AI Gateway access and try again.' }
  }
}

const roleSchema = z.object({
  userId: z.string().min(1).max(80),
  role: z.enum(['member', 'admin']),
})

const statusSchema = z.object({
  userId: z.string().min(1).max(80),
  status: z.enum(['active', 'suspended']),
})

export async function updateUserRoleAction(input: unknown): Promise<ActionState> {
  const user = await getCurrentUser()
  if (!user || user.role !== 'admin') return { error: 'Administrator access is required.' }

  const parsed = roleSchema.safeParse(input)
  if (!parsed.success) return { error: 'That request is not valid.' }

  const result = await setUserRole(user.id, parsed.data.userId, parsed.data.role)
  revalidatePath('/admin')
  return result.ok ? { ok: true, notice: result.notice } : { error: result.error }
}

export async function updateUserStatusAction(input: unknown): Promise<ActionState> {
  const user = await getCurrentUser()
  if (!user || user.role !== 'admin') return { error: 'Administrator access is required.' }

  const parsed = statusSchema.safeParse(input)
  if (!parsed.success) return { error: 'That request is not valid.' }

  const result = await setUserStatus(user.id, parsed.data.userId, parsed.data.status)
  revalidatePath('/admin')
  return result.ok ? { ok: true, notice: result.notice } : { error: result.error }
}
