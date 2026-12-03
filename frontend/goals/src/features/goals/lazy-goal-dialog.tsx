import { lazy, Suspense, useEffect, useState, type ComponentProps } from 'react'

const loadGoalDialog = () => import('./goal-dialog')

const GoalDialog = lazy(async () => ({ default: (await loadGoalDialog()).GoalDialog }))

/**
 * The goal form with its date picker, downloaded only when first opened. For
 * pages where creating a goal is occasional (Home), so their first load
 * doesn't carry it. The code is fetched once the browser is idle, so the
 * first tap doesn't wait for it.
 */
export function LazyGoalDialog(props: ComponentProps<typeof GoalDialog>) {
  // Once opened it stays mounted, so closing can play its exit animation.
  const [requested, setRequested] = useState(props.open)
  if (props.open && !requested) setRequested(true)

  useEffect(() => {
    const prefetch = () => void loadGoalDialog()
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(prefetch, { timeout: 5_000 })
      return () => window.cancelIdleCallback(id)
    }
    // Safari before 18 has no requestIdleCallback.
    const timer = setTimeout(prefetch, 2_000)
    return () => clearTimeout(timer)
  }, [])

  if (!requested) return null
  return (
    <Suspense fallback={null}>
      <GoalDialog {...props} />
    </Suspense>
  )
}
