// What the remotes expose, as the shell sees it. Keep in step with each
// remote's `exposes` in its vite.config.ts.
declare module 'goals/HomePage' {
  const HomePage: import('react').ComponentType
  export default HomePage
}

declare module 'goals/GoalsPage' {
  const GoalsPage: import('react').ComponentType
  export default GoalsPage
}

declare module 'performance/PerformancePage' {
  const PerformancePage: import('react').ComponentType
  export default PerformancePage
}
