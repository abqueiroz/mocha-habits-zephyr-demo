// From Mocha Habits (frontend/src/features/auth/forgot-password-page.tsx).
import { useState, type FormEvent } from 'react'
import { Button, FormTextInput, Typography } from '@mocha/design-system'
import { useMutation } from '@tanstack/react-query'
import { Link, useLocation } from 'react-router'
import { ApiError, requestPasswordReset } from '@mocha-demo/api-client'
import { errorMessage, useT } from '@mocha-demo/messages'
import { AuthLayout } from './auth-layout'

export function ForgotPasswordPage() {
  const t = useT('auth')
  const location = useLocation()
  const [email, setEmail] = useState(
    (location.state as { email?: string } | null)?.email ?? '',
  )

  const request = useMutation({
    mutationFn: () => requestPasswordReset(email),
    meta: { inlineErrors: true },
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    request.mutate()
  }

  const back = (
    <Button asChild variant="text" className="max-sm:min-h-10">
      <Link to="/login">{t('backToLogin')}</Link>
    </Button>
  )

  // The same words whether or not the account exists: the API doesn't tell.
  if (request.isSuccess) {
    return (
      <AuthLayout title={t('forgot.sentTitle')} description={t('forgot.sent', { email })}>
        <div className="flex flex-col">{back}</div>
      </AuthLayout>
    )
  }

  const emailError =
    request.error instanceof ApiError ? request.error.fieldErrors.email?.[0] : undefined

  return (
    <AuthLayout title={t('forgot.title')} description={t('forgot.description')}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        <FormTextInput
          size="full"
          label={t('email')}
          type="email"
          autoComplete="email"
          autoFocus
          value={email}
          error={emailError}
          onChange={(event) => setEmail(event.target.value)}
        />
        {request.isError && !emailError && (
          <Typography as="p" variant="body-2" color="error" role="alert">
            {errorMessage(request.error)}
          </Typography>
        )}
        <Button type="submit" className="max-sm:min-h-10" loading={request.isPending}>
          {t('forgot.submit')}
        </Button>
        {back}
      </form>
    </AuthLayout>
  )
}
