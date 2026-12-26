import { randomBytes } from 'node:crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { safeNextPath } from '@/lib/auth'
import {
  buildGoogleAuthRequest,
  googleConfigured,
  googleRedirectUri,
  OAUTH_STATE_COOKIE,
  OAUTH_STATE_MAX_AGE_SECONDS,
} from '@/lib/google-oauth'
import { originFromHeaders } from '@/lib/origin'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const origin = originFromHeaders(request.headers)
  const next = safeNextPath(url.searchParams.get('next'))

  if (!googleConfigured()) {
    return NextResponse.redirect(`${origin}/login?error=google-config`)
  }

  const state = randomBytes(24).toString('base64url')
  const { url: authorizeUrl, verifier } = buildGoogleAuthRequest(googleRedirectUri(request.headers), state)

  const payload = Buffer.from(JSON.stringify({ state, verifier, next, issuedAt: Date.now() })).toString('base64url')
  const jar = await cookies()
  jar.set(OAUTH_STATE_COOKIE, payload, {
    httpOnly: true,
    secure: origin.startsWith('https://'),
    sameSite: 'lax',
    path: '/api/auth/google',
    maxAge: OAUTH_STATE_MAX_AGE_SECONDS,
  })

  return NextResponse.redirect(authorizeUrl)
}
