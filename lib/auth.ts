import { cache } from 'react'
import { cookies, headers } from 'next/headers'
import { randomBytes, randomUUID } from 'node:crypto'
import { prisma } from './db'
import { hashPassword, hashToken, verifyPassword } from './password'
import type { SessionUser } from './types'

const SESSION_COOKIE = 'whatnow_session'
const SESSION_DAYS = 14

export { hashPassword, hashToken, verifyPassword }

export function newId(): string {
  return randomUUID()
}

async function cookieOptions() {
  const list = await headers()
  const proto = list.get('x-forwarded-proto')?.split(',')[0]?.trim()
  // The v0 preview embeds the app in an iframe, so cross-site cookies need SameSite=None + Secure there.
  const secure = proto === 'https' || process.env.NODE_ENV === 'production'
  return {
    httpOnly: true,
    secure,
    sameSite: (secure ? 'none' : 'lax') as 'none' | 'lax',
    path: '/',
  }
}

export async function startSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString('base64url')
  const now = new Date()
  const expiresAt = new Date(now.getTime() + SESSION_DAYS * 24 * 60 * 60 * 1000)

  await prisma.session.deleteMany({ where: { expiresAt: { lt: now } } })
  await prisma.session.create({
    data: { tokenHash: hashToken(token), userId, expiresAt },
  })

  const jar = await cookies()
  jar.set(SESSION_COOKIE, token, { ...(await cookieOptions()), maxAge: SESSION_DAYS * 24 * 60 * 60 })
}

export async function endSession(): Promise<void> {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  if (token) await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } })
  jar.set(SESSION_COOKIE, '', { ...(await cookieOptions()), maxAge: 0 })
}

const sessionUserSelect = { id: true, name: true, email: true, role: true, status: true, createdAt: true } as const

type SessionUserRow = {
  id: string
  name: string
  email: string
  role: string
  status: string
  createdAt: Date
}

function toSessionUser(user: SessionUserRow): SessionUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role === 'admin' ? 'admin' : 'member',
    createdAt: user.createdAt.toISOString(),
  }
}

export async function getSessionUser(userId: string): Promise<SessionUser | null> {
  if (!userId) return null
  const user = await prisma.user.findUnique({ where: { id: userId }, select: sessionUserSelect })
  if (!user || user.status !== 'active') return null
  return toSessionUser(user)
}

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  if (!token) return null

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { select: sessionUserSelect } },
  })

  if (!session || session.expiresAt.getTime() <= Date.now() || session.user.status !== 'active') return null

  return toSessionUser(session.user)
})

export async function revokeUserSessions(userId: string): Promise<void> {
  await prisma.session.deleteMany({ where: { userId } })
}

export async function countActiveAdmins(): Promise<number> {
  return prisma.user.count({ where: { role: 'admin', status: 'active' } })
}

export function safeNextPath(value: unknown, fallback = '/community'): string {
  if (typeof value !== 'string') return fallback
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return fallback
  return value
}

export function emailIsValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254
}
