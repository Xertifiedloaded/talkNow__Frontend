'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, KeyRound, Loader2, MailCheck, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FormAlert, fieldInputClass } from '@/components/ui/field'
import { cn } from '@/lib/utils'

type ApiResult = {
  ok?: boolean
  error?: string
  notice?: string
  delivered?: boolean
  devCode?: string
}

type Busy = null | 'sending' | 'resending' | 'verifying'

export function OtpLoginForm({ next }: { next: string }) {
  const router = useRouter()
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState<Busy>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [devCode, setDevCode] = useState('')

  const loginHref = next && next !== '/community' ? `/login?next=${encodeURIComponent(next)}` : '/login'

  async function post(path: string, payload: Record<string, string>): Promise<ApiResult> {
    try {
      const response = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      return (await response.json()) as ApiResult
    } catch {
      return { ok: false, error: 'Something went wrong. Check your connection and try again.' }
    }
  }

  async function sendCode(mode: 'sending' | 'resending') {
    const target = email.trim().toLowerCase()
    if (!target) {
      setError('Enter your email address first.')
      return
    }

    setBusy(mode)
    setError('')
    setNotice('')
    setDevCode('')

    const result = await post('/api/auth/otp/request', { email: target })
    setBusy(null)

    if (!result.ok) {
      setError(result.error ?? 'Could not send a code. Try again.')
      return
    }

    setNotice(result.notice ?? '')
    setDevCode(result.devCode ?? '')
    setStep('code')
    setCode('')
  }

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy('verifying')
    setError('')

    const result = await post('/api/auth/otp/verify', { email: email.trim().toLowerCase(), code: code.trim() })
    if (!result.ok) {
      setBusy(null)
      setError(result.error ?? 'That code could not be verified. Try again.')
      return
    }

    router.replace(next)
    router.refresh()
  }

  if (step === 'email') {
    return (
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.4rem]">
          Log in with a code
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
          Enter your email address and we will send a 6-digit sign-in code. No password needed.
        </p>

        <form
          onSubmit={event => {
            event.preventDefault()
            void sendCode('sending')
          }}
          className="mt-7 space-y-5"
        >
          <Field id="otp-email" label="Email address">
            <input
              id="otp-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="you@example.com"
              className={fieldInputClass}
            />
          </Field>

          {error && <FormAlert>{error}</FormAlert>}

          <Button type="submit" size="lg" className="w-full" disabled={busy !== null}>
            {busy === 'sending' ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
            {busy === 'sending' ? 'Sending code…' : 'Send me a code'}
          </Button>
        </form>

        <p className="mt-7 text-center text-sm text-ink-soft">
          <Link href={loginHref} className="inline-flex items-center gap-1.5 font-bold text-brand transition-colors hover:text-brand-strong">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Log in with a password instead
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.4rem]">Check your email</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
        We sent a 6-digit code to <span className="font-semibold text-ink">{email.trim().toLowerCase()}</span>. It expires
        in 10 minutes.
      </p>

      {notice && (
        <FormAlert tone="notice" className="mt-6">
          <p>{notice}</p>
          {devCode && (
            <div className="mt-2">
              <p className="text-xs font-normal text-brand-strong/80">
                Email delivery is not connected in this preview, so your code is shown here:
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tracking-[0.32em] text-brand-strong" data-testid="otp-dev-code">
                {devCode}
              </p>
            </div>
          )}
        </FormAlert>
      )}

      <form onSubmit={verify} className="mt-7 space-y-5">
        <Field id="otp-code" label="6-digit code">
          <input
            id="otp-code"
            name="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            required
            value={code}
            onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            className={cn(fieldInputClass, 'text-center font-mono text-lg tracking-[0.4em]')}
          />
        </Field>

        {error && <FormAlert>{error}</FormAlert>}

        <Button type="submit" size="lg" className="w-full" disabled={busy !== null || code.length !== 6}>
          {busy === 'verifying' ? <Loader2 className="animate-spin" aria-hidden="true" /> : <MailCheck aria-hidden="true" />}
          {busy === 'verifying' ? 'Verifying code…' : 'Verify code and log in'}
        </Button>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
          <button
            type="button"
            onClick={() => void sendCode('resending')}
            disabled={busy !== null}
            className="inline-flex items-center gap-1.5 font-semibold text-brand transition-colors hover:text-brand-strong disabled:opacity-55"
          >
            {busy === 'resending' ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <KeyRound className="size-4" aria-hidden="true" />
            )}
            {busy === 'resending' ? 'Sending a new code…' : 'Resend code'}
          </button>
          <button
            type="button"
            onClick={() => {
              setStep('email')
              setError('')
              setNotice('')
              setDevCode('')
              setCode('')
            }}
            className="font-semibold text-ink-soft transition-colors hover:text-brand"
          >
            Use a different email
          </button>
        </div>
      </form>

      <p className="mt-7 text-center text-sm text-ink-soft">
        <Link href={loginHref} className="inline-flex items-center gap-1.5 font-bold text-brand transition-colors hover:text-brand-strong">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to password login
        </Link>
      </p>
    </div>
  )
}
