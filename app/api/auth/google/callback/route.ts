import { timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { safeNextPath, startSession } from '@/lib/auth'
import { signInWithGoogleProfile } from '@/lib/auth-service'
import {
  fetchGoogleProfile,
  googleConfigured,
  googleRedirectUri,
  OAUTH_STATE_COOKIE,
  OAUTH_STATE_MAX_AGE_SECONDS,
} from '@/lib/google-oauth'
import { originFromHeaders } from '@/lib/origin'

export const dynamic = 'force-dynamic'

type SavedState = {
  state?: unknown
  verifier?: unknown
  next?: unknown
  issuedAt?: unknown
}

function sameValue(a: string, b: string): boolean {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const origin = originFromHeaders(request.headers)

  const jar = await cookies()
  const raw = jar.get(OAUTH_STATE_COOKIE)?.value
  jar.set(OAUTH_STATE_COOKIE, '', {
    httpOnly: true,
    secure: origin.startsWith('https://'),
    sameSite: 'lax',
    path: '/api/auth/google',
    maxAge: 0,
  })

  const fail = (reason: 'google' | 'google-config' | 'account') =>
    NextResponse.redirect(`${origin}/login?error=${reason}`)

  if (!googleConfigured()) return fail('google-config')
  if (url.searchParams.get('error')) return fail('google')

  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')
  if (!code || !state || !raw) return fail('google')

  let saved: SavedState
  try {
    saved = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8')) as SavedState
  } catch {
    return fail('google')
  }

  const expectedState = typeof saved.state === 'string' ? saved.state : ''
  const verifier = typeof saved.verifier === 'string' ? saved.verifier : ''
  const fresh = typeof saved.issuedAt === 'number' && Date.now() - saved.issuedAt < OAUTH_STATE_MAX_AGE_SECONDS * 1000

  if (!expectedState || !verifier || !fresh || !sameValue(expectedState, state)) return fail('google')

  const profile = await fetchGoogleProfile(code, verifier, googleRedirectUri(request.headers))
  if (!profile) return fail('google')

  const result = await signInWithGoogleProfile(profile)
  if (!result.ok) return fail(result.status === 403 ? 'account' : 'google')

  await startSession(result.userId)
  return NextResponse.redirect(`${origin}${safeNextPath(saved.next)}`)
}
