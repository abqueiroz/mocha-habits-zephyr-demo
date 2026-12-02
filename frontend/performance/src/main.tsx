import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import PerformancePage from './pages/performance/page'

/**
 * Standalone entry, for working on this remote without the shell
 * (http://localhost:3002). The shell imports the page through `remoteEntry.js`.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PerformancePage />
  </StrictMode>,
)
