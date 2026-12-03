import { api } from '@mocha-demo/api-client'
import type { CheckInResult, GoalView } from '@mocha-demo/api-types'
import { errorMessage } from '@mocha-demo/i18n'
import { showSnackbar } from '@mocha/design-system'
import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { getDefaultStore, useAtomValue } from 'jotai'
import { pendingCheckInsAtom } from '../state'
import { refreshCheckInData } from './queries'

const SETTLE_MS = 800
let timer: ReturnType<typeof setTimeout> | undefined

/** Sends what changed since the first tap of the burst, then refreshes once. */
async function flush(queryClient: QueryClient) {
  const store = getDefaultStore()
  const pending = store.get(pendingCheckInsAtom)
  const changed = Object.entries(pending).filter(([, { server, desired }]) => server !== desired)

  const results = await Promise.allSettled(
    changed.map(([id, { desired }]) =>
      api<CheckInResult>(`/goals/${id}/check-in`, { method: desired ? 'POST' : 'DELETE' }),
    ),
  )
  const failure = results.find((result) => result.status === 'rejected')
  if (failure) showSnackbar({ title: errorMessage(failure.reason), variant: 'error' })

  await refreshCheckInData(queryClient)
  // Only the goals of this burst: a tap made while it was in flight stays pending.
  store.set(pendingCheckInsAtom, (current) => {
    const next = { ...current }
    for (const [id, sent] of Object.entries(pending)) {
      if (next[id]?.desired === sent.desired) delete next[id]
    }
    return next
  })
}

/** Today's checkbox for a goal: what it shows, and how to flip it. */
export function useCheckIn() {
  const queryClient = useQueryClient()
  const pending = useAtomValue(pendingCheckInsAtom)

  return {
    isDone: (goal: GoalView) => pending[goal.id]?.desired ?? goal.doneToday,
    /** Check-ins added (+) or removed (-) by taps not yet confirmed: for an optimistic score. */
    pendingDelta: Object.values(pending).reduce(
      (sum, { server, desired }) => sum + (desired === server ? 0 : desired ? 1 : -1),
      0,
    ),
    toggle: (goal: GoalView) => {
      const store = getDefaultStore()
      store.set(pendingCheckInsAtom, (current) => {
        const entry = current[goal.id] ?? { server: goal.doneToday, desired: goal.doneToday }
        return { ...current, [goal.id]: { ...entry, desired: !entry.desired } }
      })
      clearTimeout(timer)
      timer = setTimeout(() => void flush(queryClient), SETTLE_MS)
    },
  }
}

/** Saves today's note (and checks the goal, if it wasn't). */
export function useSaveNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, note }: { id: string; note: string }) =>
      api<CheckInResult>(`/goals/${id}/check-in`, { method: 'POST', body: { note } }),
    meta: { inlineErrors: true },
    onSuccess: () => refreshCheckInData(queryClient),
  })
}
