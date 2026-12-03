// From Mocha Habits (frontend/src/features/auth/verify-email-step.tsx).
import { useState, type FormEvent } from 'react'
import { Button, FormTextInput, Typography } from '@mocha/design-system'
import { useMutation } from '@tanstack/react-query'
import { ApiError, resendCode, verifyEmail } from '@mocha-demo/api-client'
import { errorMessage, useT } from '@mocha-demo/messages'
import { AuthLayout } from './auth-layout'

interface VerifyEmailStepProps {
  email: string
  password: string
  /** False when the account was created but the message didn't go out. */
  emailSent: boolean
  onBack: () => void
}

/**
 * The step between creating an account and entering it. A code, not a link:
 * on iPhone a link opens in Safari, which shares no session with the app on
 * the Home Screen. Signing in again brings an interrupted person back here.
 */
export function VerifyEmailStep({ email, password, emailSent, onBack }: VerifyEmailStepProps) {
  const t = useT('auth')
  const [code, setCode] = useState('')

  // Success writes the session, and the page leaves by itself.
  const confirm = useMutation({
    mutationFn: () => verifyEmail({ email, password, code }),
    meta: { inlineErrors: true },
  })
  const resend = useMutation({
    mutationFn: () => resendCode({ email, password }),
    meta: { inlineErrors: true },
    onSuccess: () => {
      setCode('')
      confirm.reset()
    },
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    resend.reset()
    confirm.mutate()
  }

  const codeError =
    confirm.error instanceof ApiError ? confirm.error.fieldErrors.code?.[0] : undefined
  const failure = resend.error ?? (codeError ? null : confirm.error)
  const notSent = !emailSent && resend.isIdle && confirm.isIdle

  return (
    <AuthLayout
      title={t('verify.title')}
      description={notSent ? t('verify.notSent') : t('verify.description', { email })}
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <FormTextInput
          size="full"
          label={t('verify.code')}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          value={code}
          error={codeError}
          // Pasted codes may come with spaces.
          onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
        />
        {failure && (
          <Typography as="p" variant="body-2" color="error" role="alert">
            {errorMessage(failure)}
          </Typography>
        )}
        {resend.isSuccess && (
          <Typography as="p" variant="body-2" color="secondary" role="status">
            {t('verify.resent')}
          </Typography>
        )}
        <Button type="submit" className="max-sm:min-h-10" loading={confirm.isPending} disabled={code.length < 6}>
          {t('verify.confirm')}
        </Button>
        <Button
          type="button"
          className="max-sm:min-h-10"
          variant="outlined-secondary"
          loading={resend.isPending}
          disabled={confirm.isPending}
          onClick={() => resend.mutate()}
        >
          {t('verify.resend')}
        </Button>
        <Button type="button" className="max-sm:min-h-10" variant="text" onClick={onBack}>
          {t('back')}
        </Button>
      </form>
    </AuthLayout>
  )
}
