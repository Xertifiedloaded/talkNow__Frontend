import { NextResponse } from 'next/server'
import { isTrustedOrigin, jsonError, readJsonBody, textField } from '@/lib/api'
import { getSessionUser, startSession } from '@/lib/auth'
import { registerUser } from '@/lib/auth-service'

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) return jsonError('Request blocked.', 403)

  const body = await readJsonBody(request)
  const result = await registerUser({
    name: textField(body, 'name'),
    email: textField(body, 'email'),
    password: textField(body, 'password', 1000),
  })
  if (!result.ok) return jsonError(result.error, result.status)

  await startSession(result.userId)
  return NextResponse.json({ ok: true, user: await getSessionUser(result.userId) }, { status: 201 })
}
