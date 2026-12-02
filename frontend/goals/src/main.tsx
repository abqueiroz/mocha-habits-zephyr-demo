import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import HomePage from './pages/home/page'
import GoalsPage from './pages/goals/page'

/**
 * Standalone entry, for working on this remote without the shell
 * (http://localhost:3001). The shell never loads this file: it imports the
 * pages through `remoteEntry.js`.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HomePage />
    <hr />
    <GoalsPage />
  </StrictMode>,
)
