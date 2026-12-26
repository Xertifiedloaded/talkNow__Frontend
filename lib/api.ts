import { NextResponse } from 'next/server'

export async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const data = await request.json()
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

export function textField(body: Record<string, unknown>, key: string, maxLength = 400): string {
  const value = body[key]
  return typeof value === 'string' ? value.slice(0, maxLength) : ''
}

export function jsonError(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status, headers: { 'Cache-Control': 'no-store' } })
}

/**
 * Rejects browser requests whose Origin header does not match the requested host.
 * Same-site cookies are sent for JSON requests only after a successful CORS
 * preflight, but form posts and no-cors fetches still need this check.
 */
export function isTrustedOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return true

  const host = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim() || request.headers.get('host')?.trim()
  if (!host) return false

  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}
