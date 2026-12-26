'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, Loader2, UserPlus } from 'lucide-react'
import { registerAction } from '@/app/actions/auth'
import { AuthDivider, GoogleButton } from '@/components/auth/google-button'
import { Button } from '@/components/ui/button'
import { Field, FormAlert, fieldInputClass } from '@/components/ui/field'
import { cn } from '@/lib/utils'

export function RegisterForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(registerAction, {})
  const [visible, setVisible] = useState(false)

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.4rem]">Join WhatNow</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
        One account to ask questions, answer others, and keep track of your answers.
      </p>

      <form action={formAction} className="mt-7 space-y-5">
        <input type="hidden" name="next" value={next} />

        <Field id="register-name" label="Full name">
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
            placeholder="e.g. Ada Nwosu"
            className={fieldInputClass}
          />
        </Field>

        <Field id="register-email" label="Email address" hint="Your email is never shown on your questions or answers.">
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            aria-describedby="register-email-hint"
            className={fieldInputClass}
          />
        </Field>

        <Field id="register-password" label="Password" hint="At least 8 characters. A short phrase works well.">
          <div className="relative">
            <input
              id="register-password"
              name="password"
              type={visible ? 'text' : 'password'}
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={200}
              placeholder="Create a password"
              aria-describedby="register-password-hint"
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

        {state.error && <FormAlert>{state.error}</FormAlert>}

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <UserPlus aria-hidden="true" />}
          {pending ? 'Creating your account…' : 'Create account'}
        </Button>

        <p className="text-center text-xs leading-relaxed text-muted">
          By joining, you agree to keep it useful: be kind, be specific, and never post other people&apos;s private
          details.
        </p>
      </form>

      <div className="mt-6 space-y-5">
        <AuthDivider />
        <GoogleButton next={next} label="Sign up with Google" />
      </div>

      <p className="mt-6 text-center text-sm text-ink-soft">
        Already have an account?{' '}
        <Link
          href={next && next !== '/community' ? `/login?next=${encodeURIComponent(next)}` : '/login'}
          className="font-bold text-brand transition-colors hover:text-brand-strong"
        >
          Log in
        </Link>
      </p>
    </div>
  )
}
