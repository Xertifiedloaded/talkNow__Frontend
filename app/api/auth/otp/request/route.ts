import { NextResponse } from 'next/server'
import { isTrustedOrigin, jsonError, readJsonBody, textField } from '@/lib/api'
import { requestLoginOtp } from '@/lib/auth-service'

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) return jsonError('Request blocked.', 403)

  const body = await readJsonBody(request)
  const result = await requestLoginOtp(textField(body, 'email'))
  if (!result.ok) return jsonError(result.error, result.status)

  return NextResponse.json({
    ok: true,
    notice: result.notice,
    delivered: result.delivered,
    devCode: result.devCode,
  })
}
