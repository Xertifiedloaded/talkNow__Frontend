import { randomUUID } from 'node:crypto'
import type { Prisma } from '@prisma/client'
import { prisma } from './db'
import { isCategory } from './categories'
import { FEED_PAGE_SIZE } from './types'
import type { Answer, Author, FeedPost, FeedResult, QuestionDetail, Role } from './types'

export { FEED_PAGE_SIZE }
export type { FeedResult }

export type FeedQuery = {
  page?: number
  limit?: number
  category?: string
  search?: string
  viewerId?: string | null
}

const POST_INCLUDE = {
  author: { select: { id: true, name: true, role: true } },
  _count: { select: { comments: { where: { status: 'published' } } } },
} satisfies Prisma.PostInclude

type PostRow = Prisma.PostGetPayload<{ include: typeof POST_INCLUDE }>
type AuthorRow = { id: string; name: string; role: string }

function toRole(value: string): Role {
  return value === 'admin' ? 'admin' : 'member'
}

function toAuthor(row: AuthorRow): Author {
  return { id: row.id, name: row.name, role: toRole(row.role) }
}

function toSearchText(...parts: string[]): string {
  return parts.join('\n').toLowerCase()
}

function toFeedPost(row: PostRow, helpfulCount: number): FeedPost {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    category: row.category,
    createdAt: row.createdAt.toISOString(),
    author: toAuthor(row.author),
    commentCount: row._count.comments,
    helpfulCount,
  }
}

async function helpfulCountsForPosts(postIds: string[]): Promise<Map<string, number>> {
  if (postIds.length === 0) return new Map()
  const reactions = await prisma.reaction.findMany({
    where: { targetType: 'post', targetId: { in: postIds } },
    select: { targetId: true },
  })
  const counts = new Map<string, number>()
  for (const reaction of reactions) {
    counts.set(reaction.targetId, (counts.get(reaction.targetId) ?? 0) + 1)
  }
  return counts
}

export function clampPage(value: unknown): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, 10_000) : 1
}

export function normalizeLimit(value: unknown, fallback = FEED_PAGE_SIZE): number {
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed < 1) return fallback
  return Math.min(parsed, 30)
}

export async function listFeed(query: FeedQuery = {}): Promise<FeedResult> {
  const page = clampPage(query.page)
  const limit = normalizeLimit(query.limit)
  const category = isCategory(query.category) ? query.category : ''
  const search = (query.search ?? '').trim().slice(0, 80)

  const where: Prisma.PostWhereInput = { status: 'published' }
  if (category) where.category = category
  if (search) where.searchText = { contains: search.toLowerCase() }

  const total = await prisma.post.count({ where })
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const safePage = Math.min(page, totalPages)

  const rows = await prisma.post.findMany({
    where,
    include: POST_INCLUDE,
    orderBy: { createdAt: 'desc' },
    skip: (safePage - 1) * limit,
    take: limit,
  })
  const helpfulCounts = await helpfulCountsForPosts(rows.map(row => row.id))

  return {
    posts: rows.map(row => toFeedPost(row, helpfulCounts.get(row.id) ?? 0)),
    pagination: { page: safePage, limit, total, totalPages },
  }
}

export async function getPostDetail(id: string, viewerId?: string | null): Promise<QuestionDetail | null> {
  const row = await prisma.post.findFirst({
    where: { id, status: 'published' },
    include: {
      ...POST_INCLUDE,
      images: { orderBy: { position: 'asc' }, select: { imageId: true } },
    },
  })
  if (!row) return null

  const [helpfulCounts, reaction] = await Promise.all([
    helpfulCountsForPosts([row.id]),
    viewerId
      ? prisma.reaction.findUnique({
          where: { targetType_targetId_userId: { targetType: 'post', targetId: id, userId: viewerId } },
          select: { kind: true },
        })
      : Promise.resolve(null),
  ])

  return {
    ...toFeedPost(row, helpfulCounts.get(row.id) ?? 0),
    images: row.images.map(image => ({ id: image.imageId, url: `/api/images/${image.imageId}` })),
    helpfulActive: reaction?.kind === 'helpful',
  }
}

export async function listAnswers(postId: string, viewerId?: string | null): Promise<Answer[]> {
  const rows = await prisma.comment.findMany({
    where: { postId, status: 'published' },
    orderBy: { createdAt: 'asc' },
    include: { author: { select: { id: true, name: true, role: true } } },
  })
  if (rows.length === 0) return []

  const reactions = await prisma.reaction.findMany({
    where: { targetType: 'comment', targetId: { in: rows.map(row => row.id) } },
    select: { targetId: true, userId: true, kind: true },
  })

  const counts = new Map<string, number>()
  const helpedByViewer = new Set<string>()
  for (const reaction of reactions) {
    counts.set(reaction.targetId, (counts.get(reaction.targetId) ?? 0) + 1)
    if (viewerId && reaction.userId === viewerId && reaction.kind === 'helpful') {
      helpedByViewer.add(reaction.targetId)
    }
  }

  return rows.map(row => ({
    id: row.id,
    content: row.content,
    createdAt: row.createdAt.toISOString(),
    edited: row.edited,
    author: toAuthor(row.author),
    helpfulCount: counts.get(row.id) ?? 0,
    helpfulActive: helpedByViewer.has(row.id),
  }))
}

export async function createPostRecord(input: {
  id: string
  title: string
  content: string
  category: string
  authorId: string
  imageIds: string[]
}): Promise<string> {
  await prisma.post.create({
    data: {
      id: input.id,
      title: input.title,
      content: input.content,
      category: input.category,
      authorId: input.authorId,
      status: 'published',
      searchText: toSearchText(input.title, input.content),
      images: {
        create: input.imageIds.map((imageId, position) => ({
          id: randomUUID(),
          position,
          image: { connect: { id: imageId } },
        })),
      },
    },
  })
  return input.id
}

export async function ownedImageIds(ownerId: string, imageIds: string[]): Promise<string[]> {
  if (imageIds.length === 0) return []
  const rows = await prisma.image.findMany({
    where: { ownerId, id: { in: imageIds } },
    select: { id: true },
  })
  const allowed = new Set(rows.map(row => row.id))
  return imageIds.filter(id => allowed.has(id))
}

export async function createCommentRecord(input: {
  id: string
  postId: string
  authorId: string
  content: string
}): Promise<void> {
  await prisma.comment.create({
    data: {
      id: input.id,
      postId: input.postId,
      authorId: input.authorId,
      content: input.content,
      status: 'published',
    },
  })
}

export async function getPostAuthor(postId: string): Promise<{ authorId: string; status: string } | null> {
  const row = await prisma.post.findUnique({
    where: { id: postId },
    select: { authorId: true, status: true },
  })
  return row ?? null
}

export async function getCommentRecord(
  commentId: string,
): Promise<{ id: string; postId: string; authorId: string; status: string } | null> {
  return prisma.comment.findUnique({
    where: { id: commentId },
    select: { id: true, postId: true, authorId: true, status: true },
  })
}

export async function softDeletePost(postId: string): Promise<boolean> {
  const result = await prisma.post.updateMany({
    where: { id: postId, status: 'published' },
    data: { status: 'deleted' },
  })
  return result.count > 0
}

export async function softDeleteComment(commentId: string): Promise<boolean> {
  const result = await prisma.comment.updateMany({
    where: { id: commentId, status: 'published' },
    data: { status: 'deleted', content: '[removed]' },
  })
  return result.count > 0
}

export type ReactionTarget = 'post' | 'comment'
export type ReactionKind = 'like' | 'love' | 'helpful'
export const REACTION_KINDS: ReactionKind[] = ['like', 'love', 'helpful']

export async function reactionTargetIsPublic(targetType: ReactionTarget, targetId: string): Promise<boolean> {
  if (targetType === 'post') {
    const count = await prisma.post.count({ where: { id: targetId, status: 'published' } })
    return count > 0
  }
  const count = await prisma.comment.count({
    where: { id: targetId, status: 'published', post: { status: 'published' } },
  })
  return count > 0
}

export async function toggleReactionRecord(
  targetType: ReactionTarget,
  targetId: string,
  userId: string,
  kind: ReactionKind,
): Promise<{ active: boolean; count: number }> {
  // One reaction per person per target: the composite unique key makes switching kinds a replace.
  const where = { targetType, targetId, userId }
  const existing = await prisma.reaction.findUnique({
    where: { targetType_targetId_userId: where },
    select: { kind: true },
  })

  let active: boolean
  if (existing && existing.kind === kind) {
    await prisma.reaction.deleteMany({ where })
    active = false
  } else {
    await prisma.reaction.upsert({
      where: { targetType_targetId_userId: where },
      create: { id: randomUUID(), ...where, kind },
      update: { kind, createdAt: new Date() },
    })
    active = true
  }

  const count = await prisma.reaction.count({ where: { targetType, targetId } })
  return { active, count }
}

export async function saveImage(input: {
  id: string
  ownerId: string
  mime: string
  data: Uint8Array
}): Promise<void> {
  await prisma.image.create({
    data: {
      id: input.id,
      ownerId: input.ownerId,
      mime: input.mime,
      size: input.data.byteLength,
      data: Buffer.from(input.data),
    },
  })
}

export async function getImage(id: string): Promise<{ mime: string; data: Uint8Array } | null> {
  const row = await prisma.image.findUnique({ where: { id }, select: { mime: true, data: true } })
  if (!row) return null
  return { mime: row.mime, data: row.data }
}

export async function listUserPosts(userId: string, limit = 20): Promise<FeedPost[]> {
  const rows = await prisma.post.findMany({
    where: { authorId: userId, status: 'published' },
    include: POST_INCLUDE,
    orderBy: { createdAt: 'desc' },
    take: limit,
  })
  const helpfulCounts = await helpfulCountsForPosts(rows.map(row => row.id))
  return rows.map(row => toFeedPost(row, helpfulCounts.get(row.id) ?? 0))
}

export async function userAnswerCount(userId: string): Promise<number> {
  return prisma.comment.count({
    where: { authorId: userId, status: 'published', post: { status: 'published' } },
  })
}

export async function categoryCounts(): Promise<Record<string, number>> {
  const rows = await prisma.post.findMany({
    where: { status: 'published' },
    select: { category: true },
  })
  const counts: Record<string, number> = {}
  for (const row of rows) counts[row.category] = (counts[row.category] ?? 0) + 1
  return counts
}

export async function communityCounts(): Promise<{ questions: number; answers: number; members: number }> {
  const [questions, answers, members] = await Promise.all([
    prisma.post.count({ where: { status: 'published' } }),
    prisma.comment.count({ where: { status: 'published' } }),
    prisma.user.count({ where: { status: 'active' } }),
  ])
  return { questions, answers, members }
}
