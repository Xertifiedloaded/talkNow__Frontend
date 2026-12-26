import type { Prisma } from '@prisma/client'
import { prisma } from './db'
import { countActiveAdmins, revokeUserSessions } from './auth'
import type { DirectoryResult, DirectorySummary, DirectoryUser, Role, UserStatus } from './types'

export const DIRECTORY_PAGE_SIZE = 10

export type DirectoryQuery = {
  search?: string
  role?: string
  status?: string
  page?: number
}

export async function getDirectorySummary(): Promise<DirectorySummary> {
  const [total, members, admins, suspended] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: 'member' } }),
    prisma.user.count({ where: { role: 'admin' } }),
    prisma.user.count({ where: { status: 'suspended' } }),
  ])
  return { total, members, admins, suspended }
}

export async function listDirectory(query: DirectoryQuery = {}): Promise<DirectoryResult> {
  const search = (query.search ?? '').trim().slice(0, 80)
  const role = query.role === 'admin' || query.role === 'member' ? query.role : ''
  const status = query.status === 'active' || query.status === 'suspended' ? query.status : ''
  const requestedPage = Number(query.page)

  const where: Prisma.UserWhereInput = {}
  if (search) where.searchText = { contains: search.toLowerCase() }
  if (role) where.role = role
  if (status) where.status = status

  const total = await prisma.user.count({ where })
  const totalPages = Math.max(1, Math.ceil(total / DIRECTORY_PAGE_SIZE))
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, totalPages) : 1

  const [rows, summary] = await Promise.all([
    prisma.user.findMany({
      where,
      select: { id: true, name: true, email: true, role: true, status: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * DIRECTORY_PAGE_SIZE,
      take: DIRECTORY_PAGE_SIZE,
    }),
    getDirectorySummary(),
  ])

  return {
    users: rows.map(
      (row): DirectoryUser => ({
        id: row.id,
        name: row.name,
        email: row.email,
        role: (row.role === 'admin' ? 'admin' : 'member') as Role,
        status: (row.status === 'suspended' ? 'suspended' : 'active') as UserStatus,
        createdAt: row.createdAt.toISOString(),
      }),
    ),
    summary,
    pagination: { page, limit: DIRECTORY_PAGE_SIZE, total, totalPages },
  }
}

type AdminMutation = { ok: true; notice: string } | { ok: false; error: string }

async function loadTarget(
  targetId: string,
): Promise<{ id: string; name: string; role: Role; status: UserStatus } | null> {
  const row = await prisma.user.findUnique({
    where: { id: targetId },
    select: { id: true, name: true, role: true, status: true },
  })
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    role: row.role === 'admin' ? 'admin' : 'member',
    status: row.status === 'suspended' ? 'suspended' : 'active',
  }
}

export async function setUserRole(actorId: string, targetId: string, role: Role): Promise<AdminMutation> {
  if (actorId === targetId) return { ok: false, error: 'You cannot change your own role.' }
  const target = await loadTarget(targetId)
  if (!target) return { ok: false, error: 'That account no longer exists.' }
  if (target.role === role) return { ok: false, error: 'That account already has this role.' }

  if (target.role === 'admin' && target.status === 'active' && (await countActiveAdmins()) <= 1) {
    return { ok: false, error: 'At least one active administrator must remain.' }
  }

  await prisma.user.update({ where: { id: targetId }, data: { role } })
  if (role === 'member') await revokeUserSessions(targetId)
  return {
    ok: true,
    notice:
      role === 'admin'
        ? `${target.name} is now an administrator.`
        : `${target.name} is now a member and has been signed out.`,
  }
}

export async function setUserStatus(actorId: string, targetId: string, status: UserStatus): Promise<AdminMutation> {
  if (actorId === targetId) return { ok: false, error: 'You cannot change your own account status.' }
  const target = await loadTarget(targetId)
  if (!target) return { ok: false, error: 'That account no longer exists.' }
  if (target.status === status) return { ok: false, error: 'That account already has this status.' }

  if (status === 'suspended' && target.role === 'admin' && (await countActiveAdmins()) <= 1) {
    return { ok: false, error: 'At least one active administrator must remain.' }
  }

  await prisma.user.update({ where: { id: targetId }, data: { status } })
  if (status === 'suspended') await revokeUserSessions(targetId)
  return {
    ok: true,
    notice: status === 'suspended' ? `${target.name} has been suspended.` : `${target.name} can sign in again.`,
  }
}
