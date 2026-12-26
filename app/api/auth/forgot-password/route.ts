import { NextResponse } from 'next/server'
import { isTrustedOrigin, jsonError, readJsonBody, textField } from '@/lib/api'
import { issuePasswordReset } from '@/lib/auth-service'
import { originFromHeaders } from '@/lib/origin'

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) return jsonError('Request blocked.', 403)

  const body = await readJsonBody(request)
  const origin = originFromHeaders(request.headers, { preferConfigured: true })
  const result = await issuePasswordReset(textField(body, 'email'), origin)
  if (!result.ok) return jsonError(result.error, result.status)

  return NextResponse.json({
    ok: true,
    notice: result.notice,
    delivered: result.delivered,
    resetPath: result.devPath,
  })
}
