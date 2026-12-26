import { headers } from 'next/headers'

const CONFIGURED_ORIGIN_KEYS = ['NEXT_PUBLIC_APP_URL', 'APP_URL'] as const
const FALLBACK_ORIGIN = 'http://localhost:3000'

function normalizeOrigin(value: string): string | null {
  try {
    return new URL(value).origin
  } catch {
    return null
  }
}

function configuredOrigin(): string | null {
  for (const key of CONFIGURED_ORIGIN_KEYS) {
    const value = process.env[key]?.trim()
    if (!value) continue
    const origin = normalizeOrigin(value)
    if (origin) return origin
  }
  if (process.env.NODE_ENV === 'production') {
    const host = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim()
    if (host) {
      const origin = normalizeOrigin(host.includes('://') ? host : `https://${host}`)
      if (origin) return origin
    }
  }
  return null
}

type OriginOptions = {
  /** Prefer a configured deployment origin over the request host, e.g. for links sent by email. */
  preferConfigured?: boolean
}

export function originFromHeaders(headerList: Headers, options: OriginOptions = {}): string {
  if (options.preferConfigured) {
    const configured = configuredOrigin()
    if (configured) return configured
  }

  const host = headerList.get('x-forwarded-host')?.split(',')[0]?.trim() || headerList.get('host')?.trim()
  if (!host) return configuredOrigin() ?? FALLBACK_ORIGIN

  const forwardedProto = headerList.get('x-forwarded-proto')?.split(',')[0]?.trim()
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)
  const proto = forwardedProto || (isLocal ? 'http' : 'https')

  return normalizeOrigin(`${proto}://${host}`) ?? FALLBACK_ORIGIN
}

export async function serverOrigin(options: OriginOptions = {}): Promise<string> {
  return originFromHeaders(await headers(), options)
}
