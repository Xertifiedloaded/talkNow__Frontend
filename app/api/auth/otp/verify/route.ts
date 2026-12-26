import { NextResponse } from 'next/server'
import { isTrustedOrigin, jsonError, readJsonBody, textField } from '@/lib/api'
import { getSessionUser, startSession } from '@/lib/auth'
import { verifyLoginOtp } from '@/lib/auth-service'

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) return jsonError('Request blocked.', 403)

  const body = await readJsonBody(request)
  const result = await verifyLoginOtp({
    email: textField(body, 'email'),
    code: textField(body, 'code', 12),
  })
  if (!result.ok) return jsonError(result.error, result.status)

  await startSession(result.userId)
  return NextResponse.json({ ok: true, user: await getSessionUser(result.userId) })
}
