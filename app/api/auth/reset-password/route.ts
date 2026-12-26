import { NextResponse } from 'next/server'
import { isTrustedOrigin, jsonError, readJsonBody, textField } from '@/lib/api'
import { resetPassword } from '@/lib/auth-service'

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) return jsonError('Request blocked.', 403)

  const body = await readJsonBody(request)
  const result = await resetPassword({
    token: textField(body, 'token', 300),
    password: textField(body, 'password', 1000),
  })
  if (!result.ok) return jsonError(result.error, result.status)

  return NextResponse.json({ ok: true })
}
