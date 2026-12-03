// Fonts are served from our own origin (no Google request, no render blocking).
// Only the subsets a page actually uses are downloaded (unicode-range).
import '@fontsource-variable/bricolage-grotesque/opsz.css'
import '@fontsource-variable/instrument-sans/wght.css'
import '@fontsource-variable/instrument-sans/wght-italic.css'
import './styles/app.css'
import { Toaster, TooltipProvider } from '@mocha/design-system'
import { queryClient } from '@mocha-demo/api-client'
import { LanguageBoundary, useLanguageSync } from '@mocha-demo/i18n'
import { useApplyTheme } from '@mocha-demo/state'
import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { router } from './router'

/**
 * Mocha's ThemeModeProvider and language setup, on the shared atoms: the
 * shell owns <html> (theme class, lang), the remotes only read the atoms.
 */
function DocumentSync({ children }: { children: ReactNode }) {
  useApplyTheme()
  useLanguageSync()
  return children
}

// Same tree as Mocha's main.tsx. The QueryClient is the shared singleton, so
// the remotes' pages read and write this same cache.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DocumentSync>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <LanguageBoundary>
            <RouterProvider router={router} />
            <Toaster />
          </LanguageBoundary>
        </TooltipProvider>
      </QueryClientProvider>
    </DocumentSync>
  </StrictMode>,
)
