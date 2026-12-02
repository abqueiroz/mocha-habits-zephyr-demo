import { lazy, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { AppShell } from './components/app-shell'
import { RemotePage } from './components/remote-page'
import { SettingsPage } from './pages/settings/page'
import './index.css'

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
    <RouterProvider router={router} />
  </StrictMode>,
)
