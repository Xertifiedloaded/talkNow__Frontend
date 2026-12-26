import { NextResponse } from 'next/server'
import { isTrustedOrigin, jsonError } from '@/lib/api'
import { endSession } from '@/lib/auth'

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) return jsonError('Request blocked.', 403)

  await endSession()
  return NextResponse.json({ ok: true })
}
