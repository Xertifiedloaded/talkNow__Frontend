import type { NextRequest } from 'next/server'
import { clampPage, listFeed, normalizeLimit } from '@/lib/posts'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  try {
    const result = await listFeed({
      page: clampPage(params.get('page')),
      limit: normalizeLimit(params.get('limit')),
      category: params.get('category') ?? undefined,
      search: params.get('search') ?? undefined,
    })
    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('[v0] feed request failed:', error)
    return Response.json({ message: 'The community feed is unavailable right now.' }, { status: 500 })
  }
}
