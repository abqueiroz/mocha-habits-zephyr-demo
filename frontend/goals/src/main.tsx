import '@fontsource-variable/bricolage-grotesque/opsz.css'
import '@fontsource-variable/instrument-sans/wght.css'
import '@fontsource-variable/instrument-sans/wght-italic.css'
import './standalone.css'
import { Toaster, TooltipProvider } from '@mocha/design-system'
import { queryClient } from '@mocha-demo/api-client'
import { LanguageBoundary, useLanguageSync, useT } from '@mocha-demo/i18n'
import { useApplyTheme } from '@mocha-demo/state'
import { SessionGate } from '@mocha-demo/ui'
import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, NavLink, Route, Routes } from 'react-router'
import { GoalsPage } from './features/goals/goals-page'
import { HomePage } from './features/profile/home-page'

/**
 * Standalone entry, for working on this remote without the shell
 * (http://localhost:3001). It stands in for what the shell provides: theme,
 * language, the design system's providers, the session and a router. The
 * shell never loads this file; it imports the pages through `remoteEntry.js`.
 */
function Standalone() {
  useApplyTheme()
  useLanguageSync()
  const t = useT('common')
  return (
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
      <main className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        <SessionGate>
          <Routes>
            <Route index element={<HomePage />} />
            <Route path="goals" element={<GoalsPage />} />
          </Routes>
        </SessionGate>
      </main>
    </BrowserRouter>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LanguageBoundary>
          <Standalone />
          <Toaster />
        </LanguageBoundary>
      </TooltipProvider>
    </QueryClientProvider>
  </StrictMode>,
)
