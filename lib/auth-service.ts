import { randomBytes, randomInt } from 'node:crypto'
import { Prisma } from '@prisma/client'
import { prisma } from './db'
import { emailIsValid, hashPassword, hashToken, newId, revokeUserSessions, verifyPassword } from './auth'
import { hashOtpCode, verifyOtpCode } from './password'
import { emailConfigured, escapeHtml, sendEmail } from './email'
import { rateLimitMessage, requestKey } from './rate-limit'

const TEN_MINUTES = 10 * 60 * 1000
const RESET_MINUTES = 30
const OTP_MINUTES = 10
const OTP_MAX_ATTEMPTS = 5

const isProduction = () => process.env.NODE_ENV === 'production'

export type Failure = { ok: false; error: string; status: number }

function failure(error: string, status = 400): Failure {
  return { ok: false, error, status }
}

export type SignInResult = { ok: true; userId: string } | Failure

function nameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? ''
  const words = local
    .split(/[._+-]+/)
    .filter(Boolean)
    .slice(0, 3)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
  return (words.join(' ').trim() || 'Member').slice(0, 80)
}

export async function registerUser(input: { name: string; email: string; password: string }): Promise<SignInResult> {
  const name = input.name.trim()
  const email = input.email.trim().toLowerCase()
  const password = input.password

  if (name.length < 2 || name.length > 80) return failure('Enter your full name (2 to 80 characters).')
  if (!emailIsValid(email)) return failure('Enter a valid email address.')
  if (password.length < 8 || password.length > 200) return failure('Your password must be at least 8 characters.')

  const limited = await rateLimitMessage(await requestKey('register'), 10, TEN_MINUTES)
  if (limited) return failure(limited, 429)

  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } })
  if (existing) return failure('An account with this email already exists. Try logging in instead.', 409)

  const userId = newId()
  try {
    // New accounts always start as members; roles are only granted by an existing administrator.
    await prisma.user.create({
      data: {
        id: userId,
        name,
        email,
        passwordHash: hashPassword(password),
        emailVerified: false,
        role: 'member',
        status: 'active',
        searchText: `${name} ${email}`.toLowerCase(),
      },
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return failure('An account with this email already exists. Try logging in instead.', 409)
    }
    throw error
  }

  return { ok: true, userId }
}

export async function loginWithPassword(input: { email: string; password: string }): Promise<SignInResult> {
  const email = input.email.trim().toLowerCase()
  const password = input.password

  if (!emailIsValid(email) || !password) return failure('Enter your email and password.')

  const limited = await rateLimitMessage(await requestKey(`login:${email}`), 8, TEN_MINUTES)
  if (limited) return failure(limited, 429)

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true, status: true },
  })

  const valid = user && user.status === 'active' && verifyPassword(password, user.passwordHash)
  if (!valid || !user) return failure('Email or password is incorrect.', 401)

  return { ok: true, userId: user.id }
}

export type PasswordResetIssue = { ok: true; notice: string; delivered: boolean; devPath?: string } | Failure

export async function issuePasswordReset(rawEmail: string, origin: string): Promise<PasswordResetIssue> {
  const email = rawEmail.trim().toLowerCase()
  if (!emailIsValid(email)) return failure('Enter a valid email address.')

  const limited = await rateLimitMessage(await requestKey('forgot'), 6, TEN_MINUTES)
  if (limited) return failure(limited, 429)

  if (!emailConfigured() && isProduction()) {
    return failure('Password reset emails are unavailable right now. Contact a community host for help.', 503)
  }

  const notice =
    'If that email belongs to an account, password reset instructions have been issued. The link expires in 30 minutes.'

  const user = await prisma.user.findFirst({
    where: { email, status: 'active' },
    select: { id: true },
  })

  if (!user) return { ok: true, notice, delivered: false }

  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + RESET_MINUTES * 60 * 1000)

  await prisma.passwordReset.deleteMany({ where: { userId: user.id } })
  await prisma.passwordReset.create({
    data: { tokenHash: hashToken(token), userId: user.id, expiresAt },
  })

  const resetPath = `/reset-password?token=${token}`
  const resetUrl = `${origin}${resetPath}`
  const delivered = await sendEmail({
    to: email,
    subject: 'Reset your WhatNow password',
    text: `Use this link to choose a new password. It expires in 30 minutes: ${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
    html: `<p>Use the link below to choose a new WhatNow password. It expires in 30 minutes.</p><p><a href="${escapeHtml(resetUrl)}">Reset your password</a></p><p>If you did not request this, you can ignore this email.</p>`,
  })

  // Without an email provider the link is only surfaced in non-production environments.
  if (!delivered && !isProduction()) return { ok: true, notice, delivered, devPath: resetPath }
  return { ok: true, notice, delivered }
}

export async function resetPassword(input: { token: string; password: string }): Promise<{ ok: true } | Failure> {
  const token = input.token
  const password = input.password

  if (password.length < 8 || password.length > 200) return failure('Your new password must be at least 8 characters.')
  if (!token) return failure('This reset link is missing its token.')

  const limited = await rateLimitMessage(await requestKey('reset'), 10, TEN_MINUTES)
  if (limited) return failure(limited, 429)

  const record = await prisma.passwordReset.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { userId: true, expiresAt: true },
  })
  if (!record || record.expiresAt.getTime() <= Date.now()) {
    return failure('This reset link is invalid or has expired. Request a new one.')
  }

  await prisma.user.update({
    where: { id: record.userId },
    data: { passwordHash: hashPassword(password) },
  })
  await prisma.passwordReset.deleteMany({ where: { userId: record.userId } })
  await revokeUserSessions(record.userId)

  return { ok: true }
}

export type OtpIssue = { ok: true; notice: string; delivered: boolean; devCode?: string } | Failure

export async function requestLoginOtp(rawEmail: string): Promise<OtpIssue> {
  const email = rawEmail.trim().toLowerCase()
  if (!emailIsValid(email)) return failure('Enter a valid email address.')

  const emailLimited = await rateLimitMessage(await requestKey(`otp-request:${email}`), 5, TEN_MINUTES)
  if (emailLimited) return failure(emailLimited, 429)
  const ipLimited = await rateLimitMessage(await requestKey('otp-request'), 20, TEN_MINUTES)
  if (ipLimited) return failure(ipLimited, 429)

  if (!emailConfigured() && isProduction()) {
    return failure('Email sign-in codes are unavailable right now. Log in with your password instead.', 503)
  }

  const code = randomInt(0, 1_000_000).toString().padStart(6, '0')
  const expiresAt = new Date(Date.now() + OTP_MINUTES * 60 * 1000)

  await prisma.otpCode.deleteMany({ where: { email, purpose: 'login' } })
  await prisma.otpCode.create({
    data: { id: newId(), email, purpose: 'login', codeHash: hashOtpCode(code), expiresAt },
  })

  const delivered = await sendEmail({
    to: email,
    subject: `${code} is your WhatNow sign-in code`,
    text: `Your WhatNow sign-in code is ${code}. It expires in ${OTP_MINUTES} minutes. If you did not request it, you can ignore this email.`,
    html: `<p>Your WhatNow sign-in code is <strong style="font-size:20px;letter-spacing:4px">${code}</strong>.</p><p>It expires in ${OTP_MINUTES} minutes. If you did not request it, you can ignore this email.</p>`,
  })

  const notice = `If ${email} can receive email, a 6-digit sign-in code is on its way. It expires in ${OTP_MINUTES} minutes.`
  return {
    ok: true,
    notice,
    delivered,
    devCode: !delivered && !isProduction() ? code : undefined,
  }
}

export async function verifyLoginOtp(input: { email: string; code: string }): Promise<SignInResult> {
  const email = input.email.trim().toLowerCase()
  const code = input.code.trim()

  if (!emailIsValid(email)) return failure('Enter a valid email address.')
  if (!/^\d{6}$/.test(code)) return failure('Enter the 6-digit code from your email.')

  const limited = await rateLimitMessage(await requestKey(`otp-verify:${email}`), 8, TEN_MINUTES)
  if (limited) return failure(limited, 429)

  const record = await prisma.otpCode.findFirst({
    where: { email, purpose: 'login' },
    orderBy: { createdAt: 'desc' },
  })

  if (!record) return failure('That code is no longer valid. Request a new one.')
  if (record.expiresAt.getTime() <= Date.now()) {
    await prisma.otpCode.deleteMany({ where: { email, purpose: 'login' } })
    return failure('That code has expired. Request a new one.')
  }
  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    await prisma.otpCode.deleteMany({ where: { email, purpose: 'login' } })
    return failure('Too many incorrect attempts. Request a new code.', 429)
  }

  if (!verifyOtpCode(code, record.codeHash)) {
    await prisma.otpCode.update({ where: { id: record.id }, data: { attempts: { increment: 1 } } })
    return failure('That code is not correct. Check it and try again.')
  }

  await prisma.otpCode.deleteMany({ where: { email, purpose: 'login' } })

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true, status: true, emailVerified: true },
  })

  if (existing) {
    if (existing.status !== 'active') {
      return failure('This account is not available. Contact a community host for help.', 403)
    }
    if (!existing.emailVerified) {
      await prisma.user.update({ where: { id: existing.id }, data: { emailVerified: true } })
    }
    return { ok: true, userId: existing.id }
  }

  const userId = newId()
  const name = nameFromEmail(email)
  try {
    await prisma.user.create({
      data: {
        id: userId,
        name,
        email,
        passwordHash: null,
        emailVerified: true,
        role: 'member',
        status: 'active',
        searchText: `${name} ${email}`.toLowerCase(),
      },
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const raced = await prisma.user.findUnique({ where: { email }, select: { id: true, status: true } })
      if (raced && raced.status === 'active') return { ok: true, userId: raced.id }
      return failure('This account is not available. Contact a community host for help.', 403)
    }
    throw error
  }

  return { ok: true, userId }
}

export type GoogleProfile = {
  sub: string
  email: string
  emailVerified: boolean
  name?: string
}

const OAUTH_PROVIDER = 'google'

export async function signInWithGoogleProfile(profile: GoogleProfile): Promise<SignInResult> {
  const email = profile.email.trim().toLowerCase()
  if (!profile.sub || !emailIsValid(email) || !profile.emailVerified) {
    return failure('Google did not return a verified email address.', 400)
  }

  const linked = await prisma.oAuthAccount.findUnique({
    where: { provider_providerAccountId: { provider: OAUTH_PROVIDER, providerAccountId: profile.sub } },
    select: { user: { select: { id: true, status: true } } },
  })
  if (linked) {
    if (linked.user.status !== 'active') {
      return failure('This account is not available. Contact a community host for help.', 403)
    }
    return { ok: true, userId: linked.user.id }
  }

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true, status: true, emailVerified: true },
  })

  if (existing) {
    if (existing.status !== 'active') {
      return failure('This account is not available. Contact a community host for help.', 403)
    }
    try {
      await prisma.oAuthAccount.create({
        data: { id: newId(), provider: OAUTH_PROVIDER, providerAccountId: profile.sub, userId: existing.id },
      })
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')) throw error
    }
    if (!existing.emailVerified) {
      await prisma.user.update({ where: { id: existing.id }, data: { emailVerified: true } })
    }
    return { ok: true, userId: existing.id }
  }

  const userId = newId()
  const name = (profile.name?.trim() || nameFromEmail(email)).slice(0, 80)
  try {
    await prisma.user.create({
      data: {
        id: userId,
        name,
        email,
        passwordHash: null,
        emailVerified: true,
        role: 'member',
        status: 'active',
        searchText: `${name} ${email}`.toLowerCase(),
        oauthAccounts: {
          create: { id: newId(), provider: OAUTH_PROVIDER, providerAccountId: profile.sub },
        },
      },
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const raced = await prisma.oAuthAccount.findUnique({
        where: { provider_providerAccountId: { provider: OAUTH_PROVIDER, providerAccountId: profile.sub } },
        select: { user: { select: { id: true, status: true } } },
      })
      if (raced && raced.user.status === 'active') return { ok: true, userId: raced.user.id }
    }
    throw error
  }

  return { ok: true, userId }
}
