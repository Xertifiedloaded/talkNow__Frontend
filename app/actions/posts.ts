'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { getCurrentUser, newId } from '@/lib/auth'
import { isCategory } from '@/lib/categories'
import { rateLimitMessage } from '@/lib/rate-limit'
import {
  REACTION_KINDS,
  createCommentRecord,
  createPostRecord,
  getCommentRecord,
  getPostAuthor,
  ownedImageIds,
  reactionTargetIsPublic,
  saveImage,
  softDeleteComment,
  softDeletePost,
  toggleReactionRecord,
  type ReactionKind,
  type ReactionTarget,
} from '@/lib/posts'
import type { ActionState } from '@/lib/types'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const MAX_IMAGES_PER_POST = 4

type UploadResult = { ok: true; id: string; url: string } | { ok: false; error: string }

export async function createPostAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser()
  if (!user) return { error: 'Log in to publish a question.' }

  const title = String(formData.get('title') ?? '').trim()
  const category = String(formData.get('category') ?? '')
  const content = String(formData.get('content') ?? '').trim()

  if (title.length < 5 || title.length > 180) return { error: 'Give your question a clear title (5 to 180 characters).' }
  if (content.length < 10 || content.length > 5000) return { error: 'Add a little more detail (10 to 5,000 characters).' }
  if (!isCategory(category)) return { error: 'Choose a category from the list.' }

  let parsedIds: unknown
  try {
    parsedIds = JSON.parse(String(formData.get('imageIds') ?? '[]'))
  } catch {
    parsedIds = []
  }
  const requestedIds = Array.isArray(parsedIds)
    ? parsedIds.filter((value): value is string => typeof value === 'string').slice(0, MAX_IMAGES_PER_POST)
    : []
  const imageIds = await ownedImageIds(user.id, [...new Set(requestedIds)])

  const limited = await rateLimitMessage(`post:${user.id}`, 5, 10 * 60 * 1000)
  if (limited) return { error: limited }

  const postId = await createPostRecord({
    id: newId(),
    title,
    content,
    category,
    authorId: user.id,
    imageIds,
  })

  revalidatePath('/')
  revalidatePath('/community')
  redirect(`/questions/${postId}`)
}

export async function uploadImageAction(formData: FormData): Promise<UploadResult> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Log in to upload images.' }

  const file = formData.get('file')
  if (!(file instanceof File)) return { ok: false, error: 'Choose an image to upload.' }
  if (file.size === 0) return { ok: false, error: 'That file is empty.' }
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, error: 'Each image must be 5 MB or smaller.' }

  const limited = await rateLimitMessage(`upload:${user.id}`, 30, 60 * 60 * 1000)
  if (limited) return { ok: false, error: limited }

  const bytes = new Uint8Array(await file.arrayBuffer())
  const mime = detectImageMime(bytes)
  if (!mime) return { ok: false, error: 'Only JPEG, PNG, WebP, or GIF images are allowed.' }

  const id = newId()
  await saveImage({ id, ownerId: user.id, mime, data: bytes })
  return { ok: true, id, url: `/api/images/${id}` }
}

function detectImageMime(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null
  const starts = (...signature: number[]) => signature.every((value, index) => bytes[index] === value)

  if (starts(0xff, 0xd8, 0xff)) return 'image/jpeg'
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png'
  if (starts(0x47, 0x49, 0x46, 0x38)) return 'image/gif'
  const isWebp =
    starts(0x52, 0x49, 0x46, 0x46) &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  if (isWebp) return 'image/webp'
  return null
}

export async function addCommentAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser()
  if (!user) return { error: 'Log in to answer a question.' }

  const postId = String(formData.get('postId') ?? '')
  const content = String(formData.get('content') ?? '').trim()

  if (content.length < 2 || content.length > 2000) return { error: 'Answers should be between 2 and 2,000 characters.' }

  const post = await getPostAuthor(postId)
  if (!post || post.status !== 'published') return { error: 'This question is no longer available.' }

  const limited = await rateLimitMessage(`comment:${user.id}`, 10, 60 * 1000)
  if (limited) return { error: limited }

  await createCommentRecord({ id: newId(), postId, authorId: user.id, content })
  revalidatePath(`/questions/${postId}`)
  revalidatePath('/community')
  return { ok: true, notice: 'Your answer has been posted.' }
}

const reactionInputSchema = z.object({
  targetType: z.enum(['post', 'comment']),
  targetId: z.string().min(1).max(80),
  kind: z.enum(REACTION_KINDS as [ReactionKind, ...ReactionKind[]]).optional(),
})

type ReactionResult = { ok: true; active: boolean; count: number } | { ok: false; error: string }

export async function toggleReactionAction(input: unknown): Promise<ReactionResult> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Log in to mark answers as helpful.' }

  const parsed = reactionInputSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'That reaction is not valid.' }
  const { targetType, targetId } = parsed.data
  const kind: ReactionKind = parsed.data.kind ?? 'helpful'

  const limited = await rateLimitMessage(`react:${user.id}`, 40, 60 * 1000)
  if (limited) return { ok: false, error: limited }

  if (!(await reactionTargetIsPublic(targetType as ReactionTarget, targetId))) {
    return { ok: false, error: 'This post is no longer available.' }
  }

  const result = await toggleReactionRecord(targetType, targetId, user.id, kind)
  if (targetType === 'post') {
    revalidatePath('/community')
    revalidatePath(`/questions/${targetId}`)
  }
  return { ok: true, ...result }
}

export async function deleteCommentAction(commentId: string): Promise<ActionState> {
  const user = await getCurrentUser()
  if (!user) return { error: 'Log in to manage your answers.' }

  const record = await getCommentRecord(String(commentId))
  if (!record || record.status !== 'published') return { error: 'That answer is no longer available.' }
  if (record.authorId !== user.id && user.role !== 'admin') {
    return { error: 'You can only remove your own answers.' }
  }

  await softDeleteComment(record.id)
  revalidatePath(`/questions/${record.postId}`)
  revalidatePath('/community')
  return { ok: true, notice: 'Answer removed.' }
}

export async function deletePostAction(postId: string): Promise<ActionState> {
  const user = await getCurrentUser()
  if (!user) return { error: 'Log in to manage your questions.' }

  const post = await getPostAuthor(String(postId))
  if (!post || post.status !== 'published') return { error: 'That question is no longer available.' }
  if (post.authorId !== user.id && user.role !== 'admin') {
    return { error: 'You can only remove your own questions.' }
  }

  await softDeletePost(String(postId))
  revalidatePath('/')
  revalidatePath('/community')
  redirect('/community')
}
