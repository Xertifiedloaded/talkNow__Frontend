'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, Loader2, LogIn } from 'lucide-react'
import { loginAction } from '@/app/actions/auth'
import { AuthDivider, GoogleButton } from '@/components/auth/google-button'
import { Button } from '@/components/ui/button'
import { Field, FormAlert, fieldInputClass } from '@/components/ui/field'
import { cn } from '@/lib/utils'

type LoginFormProps = {
  next: string
  resetNotice?: string
  oauthError?: string
}

export function LoginForm({ next, resetNotice, oauthError }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(loginAction, {})
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const codeHref = next && next !== '/community' ? `/login/code?next=${encodeURIComponent(next)}` : '/login/code'

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.4rem]">Welcome back</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
        Log in to ask, answer, and keep track of your questions.
      </p>

      {resetNotice && (
        <FormAlert tone="notice" className="mt-6">
          {resetNotice}
        </FormAlert>
      )}

      {oauthError && (
        <FormAlert className="mt-4">{oauthError}</FormAlert>
      )}

      <form action={formAction} className="mt-7 space-y-5">
        <input type="hidden" name="next" value={next} />

        <Field id="login-email" label="Email address">
          <input
            id="login-email"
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

        <Field id="login-password" label="Password">
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={visible ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={event => setPassword(event.target.value)}
              placeholder="Your password"
              className={cn(fieldInputClass, 'pr-12')}
            />
            <button
              type="button"
              onClick={() => setVisible(value => !value)}
              aria-label={visible ? 'Hide password' : 'Show password'}
              aria-pressed={visible}
              className="absolute right-3 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-brand-soft hover:text-ink"
            >
              {visible ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
            </button>
          </div>
        </Field>

        <div className="flex items-center justify-end">
          <Link href="/forgot-password" className="text-sm font-semibold text-brand transition-colors hover:text-brand-strong">
            Forgot password?
          </Link>
        </div>

        {state.error && <FormAlert>{state.error}</FormAlert>}

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <LogIn aria-hidden="true" />}
          {pending ? 'Logging in…' : 'Log in'}
        </Button>
      </form>

      <div className="mt-6 space-y-5">
        <AuthDivider />
        <GoogleButton next={next} />
      </div>

      <p className="mt-6 text-center text-sm text-ink-soft">
        Prefer no password?{' '}
        <Link href={codeHref} className="font-bold text-brand transition-colors hover:text-brand-strong">
          Email me a login code
        </Link>
      </p>

      <p className="mt-4 text-center text-sm text-ink-soft">
        New to WhatNow?{' '}
        <Link
          href={next && next !== '/community' ? `/register?next=${encodeURIComponent(next)}` : '/register'}
          className="font-bold text-brand transition-colors hover:text-brand-strong"
        >
          Create an account
        </Link>
      </p>
    </div>
  )
}
