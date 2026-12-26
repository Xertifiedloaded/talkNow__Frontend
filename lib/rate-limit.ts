import { headers } from 'next/headers'

type Bucket = { hits: number[]; updatedAt: number }

const buckets = new Map<string, Bucket>()
const MAX_BUCKETS = 5000

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfterSeconds: number } {
  const now = Date.now()
  const bucket = buckets.get(key)
  const hits = (bucket?.hits ?? []).filter(time => now - time < windowMs)

  if (hits.length >= limit) {
    buckets.set(key, { hits, updatedAt: now })
    return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((hits[0] + windowMs - now) / 1000)) }
  }

  hits.push(now)
  buckets.set(key, { hits, updatedAt: now })

  if (buckets.size > MAX_BUCKETS) {
    for (const [bucketKey, value] of buckets) {
      if (now - value.updatedAt > windowMs) buckets.delete(bucketKey)
    }
  }

  return { ok: true, retryAfterSeconds: 0 }
}

export async function requestKey(scope: string): Promise<string> {
  const list = await headers()
  const forwarded = list.get('x-forwarded-for')?.split(',')[0]?.trim()
  const ip = forwarded || list.get('x-real-ip') || 'local'
  return `${scope}:${ip}`
}

export async function rateLimitMessage(key: string, limit: number, windowMs: number): Promise<string | null> {
  const result = rateLimit(key, limit, windowMs)
  if (result.ok) return null
  return `Too many requests. Try again in ${result.retryAfterSeconds} seconds.`
}
