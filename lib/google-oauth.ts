import { createHash, randomBytes } from 'node:crypto'
import { createRemoteJWKSet, jwtVerify } from 'jose'
import { originFromHeaders } from './origin'
import type { GoogleProfile } from './auth-service'

const AUTHORIZE_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth'
const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token'
const GOOGLE_JWKS = new URL('https://www.googleapis.com/oauth2/v3/certs')

const googleJwks = createRemoteJWKSet(GOOGLE_JWKS)

export const OAUTH_STATE_COOKIE = 'whatnow_oauth'
export const OAUTH_STATE_MAX_AGE_SECONDS = 10 * 60

export function googleConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
}

export function googleRedirectUri(headerList: Headers): string {
  return `${originFromHeaders(headerList)}/api/auth/google/callback`
}

export function buildGoogleAuthRequest(redirectUri: string, state: string): { url: string; verifier: string } {
  const clientId = process.env.GOOGLE_CLIENT_ID
  if (!clientId) throw new Error('GOOGLE_CLIENT_ID is not set')

  const verifier = randomBytes(32).toString('base64url')
  const challenge = createHash('sha256').update(verifier).digest('base64url')

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    prompt: 'select_account',
  })

  return { url: `${AUTHORIZE_ENDPOINT}?${params.toString()}`, verifier }
}

export async function fetchGoogleProfile(
  code: string,
  verifier: string,
  redirectUri: string,
): Promise<GoogleProfile | null> {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  if (!clientId || !clientSecret) return null

  try {
    const response = await fetch(TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
        code_verifier: verifier,
      }),
      cache: 'no-store',
    })

    if (!response.ok) {
      console.error('[oauth] Google token exchange failed with status', response.status)
      return null
    }

    const tokens = (await response.json()) as { id_token?: unknown }
    if (typeof tokens.id_token !== 'string') return null

    const { payload } = await jwtVerify(tokens.id_token, googleJwks, {
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
      audience: clientId,
    })

    if (typeof payload.sub !== 'string' || typeof payload.email !== 'string') return null

    return {
      sub: payload.sub,
      email: payload.email,
      emailVerified: payload.email_verified === true,
      name: typeof payload.name === 'string' ? payload.name : undefined,
    }
  } catch (error) {
    console.error('[oauth] Google sign-in verification failed', error instanceof Error ? error.message : error)
    return null
  }
}
