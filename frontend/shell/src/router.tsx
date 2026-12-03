import { lazy, type ComponentType } from 'react'
import { createBrowserRouter, Navigate } from 'react-router'
import { AuthPage, ForgotPasswordPage, RequireSession, ResetPasswordPage } from '@mocha-demo/ui'
import { AppShell } from './shell/app-shell'
import { RemotePage } from './shell/remote-page'

/*
 * Mocha's router (frontend/src/router.tsx), cut to this demo's pages. Home
 * and Goals come from the `goals` remote, Performance from `performance`:
 * each is its own chunk, fetched from the remote's origin on first visit.
 * Settings belongs to the shell, as the account does. Signing in, as in
 * Mocha: /login, /forgot-password and /reset-password work without a session;
 * everything else is behind RequireSession, which sends a signed-out person
 * to /login and back.
 */
// Loaders, not lazy pages: RemotePage builds the lazy page, and a new one on retry.
const loadHome = () => import('goals/HomePage')
const loadGoals = () => import('goals/GoalsPage')
const loadPerformance = () => import('performance/PerformancePage')

function page<M>(load: () => Promise<M>, name: keyof M) {
  return lazy(async () => ({ default: (await load())[name] as ComponentType }))
}

const SettingsPage = page(
  () => import('./features/settings/account-settings-page'),
  'AccountSettingsPage',
)

export const router = createBrowserRouter([
  { path: '/login', element: <AuthPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  {
    element: <RequireSession />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/', element: <RemotePage remote="goals" load={loadHome} /> },
          { path: '/performance', element: <RemotePage remote="performance" load={loadPerformance} /> },
          { path: '/goals', element: <RemotePage remote="goals" load={loadGoals} /> },
          { path: '/settings', element: <SettingsPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
