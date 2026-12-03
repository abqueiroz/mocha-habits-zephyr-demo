// Fonts are served from our own origin (no Google request, no render blocking).
// Only the subsets a page actually uses are downloaded (unicode-range).
import '@fontsource-variable/bricolage-grotesque/opsz.css'
import '@fontsource-variable/instrument-sans/wght.css'
import '@fontsource-variable/instrument-sans/wght-italic.css'
import './styles/app.css'
import { Toaster, TooltipProvider } from '@mocha/design-system'
import { queryClient } from '@mocha-demo/api-client'
import { ThemeModeProvider } from '@mocha-demo/state'
import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { router } from './router'

// Same tree as Mocha's main.tsx. The theme context and the QueryClient come
// from shared singletons, so the remotes' pages, rendered inside this tree,
// read the same theme and the same query cache.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeModeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <RouterProvider router={router} />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeModeProvider>
  </StrictMode>,
)
