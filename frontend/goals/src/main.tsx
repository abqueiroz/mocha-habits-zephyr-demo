import '@fontsource-variable/bricolage-grotesque/opsz.css'
import '@fontsource-variable/instrument-sans/wght.css'
import '@mocha/design-system/styles.css'
import './standalone.css'
import { showSnackbar, Toaster, TooltipProvider } from '@mocha/design-system'
import { createQueryClient } from '@mocha-demo/api-client'
import { common, DesignSystemLocale, errorMessage, useLanguageSync } from '@mocha-demo/i18n'
import { useApplyTheme } from '@mocha-demo/state'
import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, NavLink, Route, Routes } from 'react-router'
import GoalsPage from './pages/goals/page'
import HomePage from './pages/home/page'

/**
 * Standalone entry, for working on this remote without the shell
 * (http://localhost:3001). It stands in for what the shell provides: the
 * QueryClient, theme, language, the design system's providers and a router. The shell never loads
 * this file; it imports the pages through `remoteEntry.js`.
 */
const queryClient = createQueryClient({
  onMutationError: (error) => showSnackbar({ title: errorMessage(error), variant: 'error' }),
})

function Standalone() {
  useApplyTheme()
  useLanguageSync()
  const t = common.useT()
  return (
    <DesignSystemLocale>
      <TooltipProvider>
      <BrowserRouter>
        <nav className="flex gap-4 border-b border-outline-1 bg-surface-1 px-6 py-3 text-sm font-medium">
          <span className="text-content-secondary">remote: goals</span>
          <NavLink to="/" end className="aria-[current=page]:text-primary-main">
            {t('nav.home')}
          </NavLink>
          <NavLink to="/goals" className="aria-[current=page]:text-primary-main">
            {t('nav.goals')}
          </NavLink>
        </nav>
        <main className="mx-auto max-w-5xl px-4 py-6">
          <Routes>
            <Route index element={<HomePage />} />
            <Route path="goals" element={<GoalsPage />} />
          </Routes>
        </main>
      </BrowserRouter>
        <Toaster />
      </TooltipProvider>
    </DesignSystemLocale>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Standalone />
    </QueryClientProvider>
  </StrictMode>,
)
