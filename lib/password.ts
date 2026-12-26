import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('base64url')
  const derived = scryptSync(password, salt, 64).toString('base64url')
  return `scrypt$${salt}$${derived}`
}

export function verifyPassword(password: string, stored: string | null | undefined): boolean {
  if (!stored) return false
  const [scheme, salt, digest] = stored.split('$')
  if (scheme !== 'scrypt' || !salt || !digest) return false
  const expected = Buffer.from(digest, 'base64url')
  const actual = scryptSync(password, salt, expected.length)
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function hashOtpCode(code: string): string {
  const salt = randomBytes(12).toString('base64url')
  const digest = createHash('sha256').update(`${salt}:${code}`).digest('base64url')
  return `otp$${salt}$${digest}`
}

export function verifyOtpCode(code: string, stored: string): boolean {
  const [scheme, salt, digest] = stored.split('$')
  if (scheme !== 'otp' || !salt || !digest) return false
  const expected = Buffer.from(digest, 'base64url')
  const actual = createHash('sha256').update(`${salt}:${code}`).digest()
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}
