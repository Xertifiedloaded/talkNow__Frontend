'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { Loader2, MailQuestion } from 'lucide-react'
import { forgotPasswordAction } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Field, FormAlert, fieldInputClass } from '@/components/ui/field'

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(forgotPasswordAction, {})

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.4rem]">
        Forgot your password?
      </h1>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
        Enter the email address on your account and we will email you a link to choose a new password. It works
        for 30 minutes.
      </p>

      <form action={formAction} className="mt-7 space-y-5">
        <Field id="forgot-email" label="Email address">
          <input
            id="forgot-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            className={fieldInputClass}
          />
        </Field>

        {state.error && <FormAlert>{state.error}</FormAlert>}

        {state.notice && (
          <FormAlert tone="notice">
            <p>{state.notice}</p>
            {state.resetPath && (
              <div className="mt-2">
                <Link href={state.resetPath} className="font-bold underline underline-offset-4">
                  Continue to reset your password
                </Link>
                <p className="mt-1 text-xs font-normal text-brand-strong/80">
                  Shown here because email delivery is not connected in this preview.
                </p>
              </div>
            )}
          </FormAlert>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <MailQuestion aria-hidden="true" />}
          {pending ? 'Issuing reset link…' : 'Send reset link'}
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-ink-soft">
        Remembered it?{' '}
        <Link href="/login" className="font-bold text-brand transition-colors hover:text-brand-strong">
          Back to log in
        </Link>
      </p>
    </div>
  )
}
