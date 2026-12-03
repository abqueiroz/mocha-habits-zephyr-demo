// From Mocha Habits (frontend/src/features/auth/reset-password-page.tsx).
import { useState, type FormEvent } from 'react'
import { Button, FormTextInput, Typography } from '@mocha/design-system'
import { useMutation } from '@tanstack/react-query'
import { Link, useLocation } from 'react-router'
import { ApiError, queryClient, resetPassword, SESSION_KEY } from '@mocha-demo/api-client'
import { errorMessage, useT } from '@mocha-demo/messages'
import { AuthLayout } from './auth-layout'

/** Opened from the e-mail: `/reset-password#token=…` (a fragment never reaches a server). */
export function ResetPasswordPage() {
  const t = useT('auth')
  const { hash } = useLocation()
  const token = new URLSearchParams(hash.slice(1)).get('token')
  const [password, setPassword] = useState('')
  const [repeated, setRepeated] = useState('')
  const [mismatch, setMismatch] = useState(false)

  const reset = useMutation({
    mutationFn: () => resetPassword({ token: token ?? '', password }),
    meta: { inlineErrors: true },
    // The API ended every session, this browser's included.
    onSuccess: () => {
      queryClient.clear()
      queryClient.setQueryData(SESSION_KEY, null)
    },
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setMismatch(password !== repeated)
    if (password === repeated) reset.mutate()
  }

  if (reset.isSuccess) {
    return (
      <AuthLayout title={t('reset.doneTitle')} description={t('reset.done')}>
        <div className="flex flex-col">
          <Button asChild className="max-sm:min-h-10">
            {/* Replaces the entry that holds the used link. */}
            <Link to="/login" replace>
              {t('login')}
            </Link>
          </Button>
        </div>
      </AuthLayout>
    )
  }

  const askAgain = (
    <Button asChild variant="text" className="max-sm:min-h-10">
      <Link to="/forgot-password">{t('reset.askAgain')}</Link>
    </Button>
  )

  if (!token) {
    return (
      <AuthLayout title={t('reset.title')} description={t('reset.incompleteLink')}>
        <div className="flex flex-col">{askAgain}</div>
      </AuthLayout>
    )
  }

  const passwordError =
    reset.error instanceof ApiError ? reset.error.fieldErrors.password?.[0] : undefined

  return (
    <AuthLayout title={t('reset.title')} description={t('reset.description')}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <FormTextInput
          size="full"
          label={t('reset.password')}
          type="password"
          placeholder={t('passwordHint')}
          autoComplete="new-password"
          autoFocus
          value={password}
          error={passwordError}
          onChange={(event) => setPassword(event.target.value)}
        />
        <FormTextInput
          size="full"
          label={t('reset.repeat')}
          type="password"
          autoComplete="new-password"
          value={repeated}
          error={mismatch ? t('reset.mismatch') : undefined}
          onChange={(event) => {
            setRepeated(event.target.value)
            setMismatch(false)
          }}
        />
        {reset.isError && !passwordError && (
          <Typography as="p" variant="body-2" color="error" role="alert">
            {errorMessage(reset.error)}
          </Typography>
        )}
        <Button type="submit" className="max-sm:min-h-10" loading={reset.isPending}>
          {t('reset.submit')}
        </Button>
        {askAgain}
      </form>
    </AuthLayout>
  )
}
