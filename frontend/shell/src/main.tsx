import '@fontsource-variable/bricolage-grotesque/opsz.css'
import '@fontsource-variable/instrument-sans/wght.css'
import '@mocha/design-system/styles.css'
import './styles/app.css'
import { QueryClientProvider } from '@tanstack/react-query'
import { lazy, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { AppProviders } from './components/app-providers'
import { AppShell } from './components/app-shell'
import { RemotePage } from './components/remote-page'
import { queryClient } from './lib/query-client'
import { SettingsPage } from './pages/settings/page'

// Each remote page is its own chunk, fetched from the remote's origin on first visit.
const HomePage = lazy(() => import('goals/HomePage'))
const GoalsPage = lazy(() => import('goals/GoalsPage'))
const PerformancePage = lazy(() => import('performance/PerformancePage'))

const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { index: true, element: <RemotePage remote="goals" page={HomePage} /> },
      { path: 'goals', element: <RemotePage remote="goals" page={GoalsPage} /> },
      { path: 'performance', element: <RemotePage remote="performance" page={PerformancePage} /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>
    </QueryClientProvider>
  </StrictMode>,
)
