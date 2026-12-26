import { getImage } from '@/lib/posts'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(request: Request, context: RouteContext) {
  const { id } = await context.params
  const image = await getImage(id)
  if (!image) return new Response('Image not found', { status: 404 })

  const etag = `"img-${id}"`
  if (request.headers.get('if-none-match') === etag) {
    return new Response(null, { status: 304, headers: { ETag: etag } })
  }

  const body = Buffer.from(image.data)
  return new Response(new Uint8Array(body), {
    headers: {
      'Content-Type': image.mime,
      'Content-Length': String(body.byteLength),
      'Cache-Control': 'public, max-age=31536000, immutable',
      ETag: etag,
      'X-Content-Type-Options': 'nosniff',
      'Content-Disposition': 'inline',
    },
  })
}
