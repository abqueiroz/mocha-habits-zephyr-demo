/**
 * Mocha's sign-in screens against a simulated API: what each form sends, and
 * where the person lands after.
 */
import { API, fixtures, nock, renderPage, setupPageTests } from '@mocha-demo/testing'
import { clearSessionToken, getSessionToken } from '@mocha-demo/api-client'
import { screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { AuthPage } from './auth-page'
import { ForgotPasswordPage } from './forgot-password-page'
import { RequireSession } from './require-session'
import { ResetPasswordPage } from './reset-password-page'

setupPageTests()

const session = { user: fixtures.me, token: 'new-session-token' }

function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route element={<RequireSession />}>
        <Route path="/" element={<p>The app</p>} />
        <Route path="/goals" element={<p>Goals page</p>} />
      </Route>
    </Routes>
  )
}

const signedOut = (route: string) => {
  clearSessionToken()
  return renderPage(<App />, { route, session: false })
}

describe('signing in', () => {
  it('sends a signed-out person to the sign-in page, then back where they were', async () => {
    nock(API)
      .post('/api/auth/login', (body: Record<string, string>) => body.email === 'guest@mocha.demo' && body.password === 'mocha-demo')
      .reply(200, session)
    const { user } = signedOut('/goals')

    expect(await screen.findByRole('heading', { name: 'Habits' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Use the demo account' }))
    await user.click(screen.getAllByRole('button', { name: 'Sign in' }).at(-1)!)

    expect(await screen.findByText('Goals page')).toBeInTheDocument()
    expect(getSessionToken()).toBe('new-session-token')
  })

  it('shows the API message for wrong credentials', async () => {
    nock(API).post('/api/auth/login').reply(401, { message: 'auth.invalidCredentials' })
    const { user } = signedOut('/login')

    await user.type(await screen.findByLabelText('E-mail or username'), 'guest@mocha.demo')
    await user.type(screen.getByLabelText('Password'), 'wrong')
    await user.click(screen.getAllByRole('button', { name: 'Sign in' }).at(-1)!)

    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect e-mail or password')
    expect(getSessionToken()).toBeNull()
  })

  it('asks for the code when the e-mail is not confirmed yet', async () => {
    nock(API).post('/api/auth/login').reply(403, { message: 'auth.emailNotVerified' })
    const { user } = signedOut('/login')

    await user.type(await screen.findByLabelText('E-mail or username'), 'ada@example.com')
    await user.type(screen.getByLabelText('Password'), 'analytical-engine')
    await user.click(screen.getAllByRole('button', { name: 'Sign in' }).at(-1)!)

    expect(await screen.findByRole('heading', { name: 'Confirm your account' })).toBeInTheDocument()
  })
})

describe('creating an account', () => {
  it('signs up, confirms the e-mailed code and enters the app', async () => {
    const register = nock(API)
      .post('/api/auth/register', (body: Record<string, string>) => body.name === 'Ada' && body.email === 'ada@example.com')
      .reply(201, { emailSent: true })
    const verify = nock(API)
      .post('/api/auth/verify-email', (body: Record<string, string>) => body.code === '123456' && body.password === 'analytical-engine')
      .reply(200, { ...session, user: { ...fixtures.me, name: 'Ada' } })
    const { user } = signedOut('/login')

    await user.click(await screen.findByRole('radio', { name: 'Select Create account' }))
    await user.type(screen.getByLabelText('Name'), 'Ada')
    await user.type(screen.getByLabelText('E-mail'), 'ada@example.com')
    await user.type(screen.getByLabelText('Password'), 'analytical-engine')
    await user.click(screen.getAllByRole('button', { name: 'Create account' }).at(-1)!)

    expect(await screen.findByText(/Type the 6-digit code we sent to ada@example.com/)).toBeInTheDocument()
    await user.type(screen.getByLabelText('Code'), '12 34 56')
    await user.click(screen.getByRole('button', { name: 'Confirm' }))

    expect(await screen.findByText('The app')).toBeInTheDocument()
    expect(register.isDone() && verify.isDone()).toBe(true)
  })

  it('shows the field errors of the sign-up form', async () => {
    nock(API)
      .post('/api/auth/register')
      .reply(400, { message: 'validation.failed', errors: { fieldErrors: { password: ['validation.passwordTooShort'] } } })
    const { user } = signedOut('/login')

    await user.click(await screen.findByRole('radio', { name: 'Select Create account' }))
    await user.type(screen.getByLabelText('Name'), 'Ada')
    await user.type(screen.getByLabelText('E-mail'), 'ada@example.com')
    await user.type(screen.getByLabelText('Password'), 'short')
    await user.click(screen.getAllByRole('button', { name: 'Create account' }).at(-1)!)

    expect(await screen.findByText('Use at least 8 characters')).toBeInTheDocument()
  })
})

describe('a forgotten password', () => {
  it('asks for the link, with the same answer for any e-mail', async () => {
    const request = nock(API).post('/api/auth/forgot-password', { email: 'guest@mocha.demo' }).reply(204)
    const { user } = signedOut('/login')

    await user.type(await screen.findByLabelText('E-mail or username'), 'guest@mocha.demo')
    await user.click(screen.getByRole('link', { name: 'Forgot your password?' }))
    expect(await screen.findByLabelText('E-mail')).toHaveValue('guest@mocha.demo')
    await user.click(screen.getByRole('button', { name: 'Send link' }))

    expect(await screen.findByRole('heading', { name: 'Check your e-mail' })).toBeInTheDocument()
    expect(request.isDone()).toBe(true)
  })

  it('sets a new password from the link, checking it was typed twice the same', async () => {
    const reset = nock(API)
      .post('/api/auth/reset-password', { token: 'abc123', password: 'brand-new-password' })
      .reply(204)
    const { user } = signedOut('/reset-password#token=abc123')

    await user.type(await screen.findByLabelText('New password'), 'brand-new-password')
    await user.type(screen.getByLabelText('Repeat the new password'), 'something-else')
    await user.click(screen.getByRole('button', { name: 'Save new password' }))
    expect(screen.getByText("The passwords don't match")).toBeInTheDocument()

    await user.clear(screen.getByLabelText('Repeat the new password'))
    await user.type(screen.getByLabelText('Repeat the new password'), 'brand-new-password')
    await user.click(screen.getByRole('button', { name: 'Save new password' }))

    expect(await screen.findByRole('heading', { name: 'Password changed' })).toBeInTheDocument()
    await waitFor(() => expect(reset.isDone()).toBe(true))
  })

  it('explains a link without its token', async () => {
    signedOut('/reset-password')

    expect(await screen.findByText(/The link is incomplete/)).toBeInTheDocument()
  })
})

describe('<RequireSession>', () => {
  it('shows the app to a signed-in person', async () => {
    renderPage(<App />, { route: '/' })

    expect(await screen.findByText('The app')).toBeInTheDocument()
  })
})
