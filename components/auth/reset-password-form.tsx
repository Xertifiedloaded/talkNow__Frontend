'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { KeyRound, Loader2 } from 'lucide-react'
import { resetPasswordAction } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Field, FormAlert, fieldInputClass } from '@/components/ui/field'

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(resetPasswordAction, {})
  const [clientError, setClientError] = useState('')

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget)
    if (String(data.get('password') ?? '') !== String(data.get('confirm') ?? '')) {
      event.preventDefault()
      setClientError('Those passwords do not match. Try again.')
      return
    }
    setClientError('')
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.4rem]">
        Choose a new password
      </h1>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
        For your security, every existing session will be signed out once the password changes.
      </p>

      <form action={formAction} onSubmit={handleSubmit} className="mt-7 space-y-5">
        <input type="hidden" name="token" value={token} />

        <Field id="reset-password" label="New password" hint="At least 8 characters.">
          <input
            id="reset-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={200}
            placeholder="New password"
            aria-describedby="reset-password-hint"
            className={fieldInputClass}
          />
        </Field>

        <Field id="reset-confirm" label="Confirm new password">
          <input
            id="reset-confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={200}
            placeholder="Type it once more"
            className={fieldInputClass}
          />
        </Field>

        {(clientError || state.error) && <FormAlert>{clientError || state.error}</FormAlert>}

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <KeyRound aria-hidden="true" />}
          {pending ? 'Updating password…' : 'Update password'}
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-ink-soft">
        <Link href="/forgot-password" className="font-bold text-brand transition-colors hover:text-brand-strong">
          Request a new reset link
        </Link>
      </p>
    </div>
  )
}
