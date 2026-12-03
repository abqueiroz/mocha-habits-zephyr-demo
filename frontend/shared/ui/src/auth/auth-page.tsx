// From Mocha Habits (frontend/src/features/auth/auth-page.tsx), plus the demo
// account's hint under the form, so anyone can try the app.
import { useState, type FormEvent } from 'react'
import { Button, FormTextInput, SegmentButton, Skeleton, Typography } from '@mocha/design-system'
import { useMutation } from '@tanstack/react-query'
import { Link, Navigate, useLocation, type Location } from 'react-router'
import { ApiError, isEmailNotVerified, login, register, useSession } from '@mocha-demo/api-client'
import { errorMessage, useT } from '@mocha-demo/messages'
import { AuthLayout } from './auth-layout'
import { VerifyEmailStep } from './verify-email-step'

type Mode = 'login' | 'register'

/** The demo account the seed fills with sample data (backend DEMO_USER_EMAIL / DEMO_PASSWORD). */
export const DEMO_ACCOUNT = { email: 'guest@mocha.demo', password: 'mocha-demo' }

export function AuthPage() {
  const { data: user, isPending } = useSession()
  const t = useT(['auth', 'common'])
  const location = useLocation()
  const [mode, setMode] = useState<Mode>('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  /** Set while the account waits for the code sent by e-mail. */
  const [verifying, setVerifying] = useState<{ emailSent: boolean } | null>(null)
  const destination = (location.state as { from?: Location } | null)?.from?.pathname ?? '/'

  const submit = useMutation({
    // Signing in writes the session, and the page leaves by itself (below).
    mutationFn: async () => {
      if (mode === 'register') setVerifying(await register(form))
      else await login(form)
    },
    meta: { inlineErrors: true },
    onError: (error) => {
      if (isEmailNotVerified(error)) setVerifying({ emailSent: true })
    },
  })

  if (isPending) return <Skeleton variant="page" />
  if (user) return <Navigate to={destination} replace />

  if (verifying) {
    return (
      <VerifyEmailStep
        email={form.email}
        password={form.password}
        emailSent={verifying.emailSent}
        onBack={() => {
          setVerifying(null)
          setMode('login')
          submit.reset()
        }}
      />
    )
  }

  const fieldErrors = submit.error instanceof ApiError ? submit.error.fieldErrors : {}
  const hasFieldErrors = Object.keys(fieldErrors).length > 0

  const change = (field: keyof typeof form) => (value: string) =>
    setForm((current) => ({ ...current, [field]: value }))

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    submit.mutate()
  }

  return (
    <AuthLayout title={t('common:appName')} description={t('common:tagline')}>
      <div className="mb-5">
        <SegmentButton
          fullWidth
          options={[
            { value: 'login', label: t('login') },
            { value: 'register', label: t('register') },
          ]}
          value={mode}
          onChange={(value) => {
            setMode(value as Mode)
            submit.reset()
          }}
        />
      </div>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        {mode === 'register' && (
          <FormTextInput
            size="full"
            label={t('name')}
            autoComplete="name"
            autoFocus
            value={form.name}
            error={fieldErrors.name?.[0]}
            onChange={(event) => change('name')(event.target.value)}
          />
        )}
        <FormTextInput
          size="full"
          label={mode === 'login' ? t('emailOrUser') : t('email')}
          type={mode === 'login' ? 'text' : 'email'}
          autoComplete={mode === 'login' ? 'username' : 'email'}
          value={form.email}
          error={fieldErrors.email?.[0]}
          onChange={(event) => change('email')(event.target.value)}
        />
        <FormTextInput
          size="full"
          label={t('password')}
          type="password"
          placeholder={mode === 'register' ? t('passwordHint') : undefined}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          value={form.password}
          error={fieldErrors.password?.[0]}
          onChange={(event) => change('password')(event.target.value)}
        />
        {submit.isError && !hasFieldErrors && (
          <Typography as="p" variant="body-2" color="error" role="alert">
            {errorMessage(submit.error)}
          </Typography>
        )}
        <Button type="submit" className="max-sm:min-h-10" loading={submit.isPending}>
          {mode === 'login' ? t('login') : t('register')}
        </Button>
        {mode === 'login' && (
          <Button asChild variant="text" className="max-sm:min-h-10">
            <Link to="/forgot-password" state={{ email: form.email }}>
              {t('forgotLink')}
            </Link>
          </Button>
        )}
      </form>
      {mode === 'login' && (
        <div className="mt-5 flex flex-col gap-2 rounded-xl border border-outline-1 bg-surface-2 p-3.5">
          <Typography as="p" variant="body-2" weight="medium">
            {t('demo.title')}
          </Typography>
          <Typography as="p" variant="caption" color="secondary">
            {t('demo.hint', DEMO_ACCOUNT)}
          </Typography>
          <Button
            type="button"
            variant="outlined-secondary"
            size="sm"
            onClick={() => setForm((current) => ({ ...current, ...DEMO_ACCOUNT }))}
          >
            {t('demo.use')}
          </Button>
        </div>
      )}
    </AuthLayout>
  )
}
