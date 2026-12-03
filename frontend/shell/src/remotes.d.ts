// What the remotes expose, as the shell sees it. Each remote's exposes.ts is
// the source; src/federation/remotes.test.ts fails when this file drifts.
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
