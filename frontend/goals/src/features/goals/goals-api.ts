// From Mocha Habits (frontend/src/features/goals/goals-api.ts), without the
// History page's query and the challenges' caches.
import { useMemo } from 'react'
import { showSnackbar } from '@mocha/design-system'
import {
  MutationObserver,
  useMutation,
  useMutationState,
  useQuery,
} from '@tanstack/react-query'
import { api, queryClient } from '@mocha-demo/api-client'
import type { CheckInResult, Goal, GoalInput, Profile } from '@mocha-demo/api-types'
import { fixedT, formatNumber } from '@mocha-demo/messages'

const t = fixedT('goals')

const GOALS_KEY = ['goals']
const PROFILES_KEY = ['profiles']

/**
 * After goals change (created, edited, archived): goals feed the graph and
 * the score. Only what is on screen is refetched; the rest just goes stale.
 */
export function refreshGoalData() {
  return Promise.all(
    [GOALS_KEY, PROFILES_KEY].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  )
}

/** After check-ins: the same caches. */
export function refreshCheckInData() {
  return refreshGoalData()
}

export function useGoals({
  includeArchived = false,
}: { includeArchived?: boolean } = {}) {
  return useQuery({
    queryKey: includeArchived ? [...GOALS_KEY, 'all'] : GOALS_KEY,
    queryFn: () =>
      api<Goal[]>(
        `/goals${includeArchived ? '?includeArchived=true' : ''}`,
      ),
  })
}

export function useSaveGoal(goalId?: string) {
  return useMutation({
    mutationFn: (input: GoalInput) =>
      goalId
        ? api<Goal>(`/goals/${goalId}`, { method: 'PUT', body: input })
        : api<Goal>('/goals', { method: 'POST', body: input }),
    meta: { inlineErrors: true },
    onSuccess: refreshGoalData,
  })
}

export function useArchiveGoal() {
  return useMutation({
    mutationFn: (id: string) =>
      api<Goal>(`/goals/${id}/archive`, { method: 'POST' }),
    onSuccess: (goal) => {
      showSnackbar({
        title: t('toast.archived'),
        description: t('toast.archivedDesc', { title: goal.title }),
        variant: 'success',
      })
      return refreshGoalData()
    },
  })
}

export function useUnarchiveGoal() {
  return useMutation({
    mutationFn: (id: string) =>
      api<Goal>(`/goals/${id}/unarchive`, { method: 'POST' }),
    onSuccess: (goal) => {
      showSnackbar({
        title: t('toast.restored'),
        description: t('toast.restoredDesc', { title: goal.title }),
        variant: 'success',
      })
      return refreshGoalData()
    },
  })
}

export function useDeleteGoal() {
  return useMutation({
    mutationFn: (id: string) => api(`/goals/${id}`, { method: 'DELETE' }),
    onSuccess: refreshGoalData,
  })
}

const CHECK_IN_KEY = ['check-in']

/** The goal as it looks once the check-in is toggled, before the server confirms. */
function toggled(goal: Goal): Goal {
  const done = !goal.doneToday
  const count = Math.max(0, goal.progress.count + (done ? 1 : -1))
  return {
    ...goal,
    doneToday: done,
    progress: { ...goal.progress, count, completed: count >= goal.progress.target },
  }
}

/**
 * The goal lists: `['goals']` (active) and `['goals', 'all']` (with archived,
 * read by the Goals page).
 */
const GOAL_LISTS = { queryKey: GOALS_KEY }

/**
 * Flips the goal in every cached list right away, so the checkbox answers on click.
 * Returns the previous caches to roll back to if the request fails.
 */
async function applyOptimisticToggle(goalId: string) {
  await queryClient.cancelQueries(GOAL_LISTS)
  await queryClient.cancelQueries({ queryKey: PROFILES_KEY })

  const snapshot = [
    ...queryClient.getQueriesData<Goal[]>(GOAL_LISTS),
    ...queryClient.getQueriesData<Profile>({ queryKey: PROFILES_KEY }),
  ]

  queryClient.setQueriesData<Goal[]>(GOAL_LISTS, (goals) =>
    goals?.map((goal) => (goal.id === goalId ? toggled(goal) : goal)),
  )
  queryClient.setQueriesData<Profile>({ queryKey: PROFILES_KEY }, (profile) => {
    const goal = profile?.isOwner && profile.goals.find(({ id }) => id === goalId)
    if (!goal) return profile
    return {
      ...profile,
      today: {
        ...profile.today,
        checkIns: Math.max(0, profile.today.checkIns + (goal.doneToday ? -1 : 1)),
      },
      goals: profile.goals.map((item) => (item === goal ? toggled(item) : item)),
    }
  })

  return snapshot
}

/**
 * How long a tapped check-in waits for another tap before reaching the server.
 * Taps within it only flip the checkbox; the server gets one request for the
 * state the person settles on, and none if it ends where it started.
 */
const SETTLE_MS = 800

interface Settling {
  /** What the server has, from before the first tap. */
  serverDone: boolean
  /** What the checkbox shows now. */
  done: boolean
  timer: ReturnType<typeof setTimeout>
}

const settling = new Map<string, Settling>()

/**
 * Goals and profiles are refetched once a burst of taps is over:
 * not while taps are still settling or another check-in is on its way.
 * (A check-in still counts as pending while its own onSettled runs.)
 */
function refreshAfterCheckIns() {
  if (settling.size > 0 || queryClient.isMutating({ mutationKey: CHECK_IN_KEY }) > 1) return
  return refreshCheckInData()
}

/**
 * Sends a settled check-in. Runs outside any component, so it still goes out
 * if the page that was tapped is gone by then.
 */
function sendCheckIn(goalId: string, done: boolean) {
  const observer = new MutationObserver(queryClient, {
    mutationKey: CHECK_IN_KEY,
    // Same variables shape as useToggleCheckIn, for usePendingCheckIns.
    mutationFn: ({ goal: { id } }: { goal: Pick<Goal, 'id'> }) =>
      api<CheckInResult>(
        `/goals/${id}/check-in`,
        done ? { method: 'POST', body: {} } : { method: 'DELETE' },
      ),
    onSuccess: ({ bonusEarned, today }) => {
      if (bonusEarned) {
        showSnackbar({
          title: t('toast.bonus', { count: bonusEarned }),
          description: t('toast.bonusDesc', { count: today.checkIns }),
          variant: 'success',
        })
      }
    },
    // A failure is shown by the global error snackbar; the refetch puts the
    // checkbox back to what the server has.
    onSettled: refreshAfterCheckIns,
  })
  observer.mutate({ goal: { id: goalId } }).catch(() => undefined)
}

/**
 * Leaving the app (closing it, switching away on a phone) sends what is still
 * settling instead of dropping it. Listening only while something settles:
 * importing this module registers nothing.
 */
function flushOnHide() {
  if (document.visibilityState === 'hidden') [...settling.keys()].forEach(flushCheckIn)
}

function flushCheckIn(goalId: string) {
  const entry = settling.get(goalId)
  if (!entry) return
  clearTimeout(entry.timer)
  settling.delete(goalId)
  if (settling.size === 0) document.removeEventListener('visibilitychange', flushOnHide)
  if (entry.done !== entry.serverDone) sendCheckIn(goalId, entry.done)
}

/**
 * Checks or unchecks today's check-in. The checkbox flips at once; the
 * request waits until the taps stop (SETTLE_MS).
 */
export function toggleTodayCheckIn(goal: Goal) {
  const entry = settling.get(goal.id)
  const serverDone = entry ? entry.serverDone : goal.doneToday
  const done = !(entry ? entry.done : goal.doneToday)

  clearTimeout(entry?.timer)
  void applyOptimisticToggle(goal.id)
  // Adding the same listener twice is a no-op, so no bookkeeping is needed.
  document.addEventListener('visibilitychange', flushOnHide)
  settling.set(goal.id, {
    serverDone,
    done,
    timer: setTimeout(() => flushCheckIn(goal.id), SETTLE_MS),
  })
}

/** Ids of the goals whose check-in is still on its way to the server. */
export function usePendingCheckIns() {
  const ids = useMutationState({
    filters: { mutationKey: CHECK_IN_KEY, status: 'pending' },
    select: (mutation) => (mutation.state.variables as { goal: Pick<Goal, 'id'> }).goal.id,
  })
  // The list keeps its identity while it doesn't change, so the set can too.
  return useMemo(() => new Set(ids), [ids])
}

export function useToggleCheckIn() {
  const mutation = useMutation({
    mutationKey: CHECK_IN_KEY,
    mutationFn: ({
      goal,
      date,
      note,
    }: {
      goal: Goal
      date?: string
      note?: string
    }) => {
      const isUndo = date ? Boolean(goal.doneYesterday) : goal.doneToday
      const query = date ? `?date=${encodeURIComponent(date)}` : ''
      return api<CheckInResult>(`/goals/${goal.id}/check-in${isUndo ? query : ''}`, {
        method: isUndo ? 'DELETE' : 'POST',
        body: isUndo ? undefined : { date, note },
      })
    },
    onMutate: ({ goal, date }) =>
      date ? undefined : applyOptimisticToggle(goal.id),
    onError: (_error, _variables, snapshot) => {
      for (const [queryKey, data] of snapshot ?? []) {
        queryClient.setQueryData(queryKey, data)
      }
    },
    onSuccess: ({ bonusEarned, today }, { goal, date }) => {
      if (date) {
        showSnackbar({
          title: goal.doneYesterday ? t('toast.yesterdayUndone') : t('toast.yesterdayDone'),
          description: goal.title,
          variant: 'success',
        })
        return
      }
      if (bonusEarned) {
        showSnackbar({
          title: t('toast.bonus', { count: bonusEarned }),
          description: t('toast.bonusDesc', { count: today.checkIns }),
          variant: 'success',
        })
      }
    },
    onSettled: refreshCheckInData,
  })
  return mutation
}

export function useAdvanceGoal() {
  return useMutation({
    mutationFn: ({
      goalId,
      amount,
      note,
      date,
    }: {
      goalId: string
      amount: number
      note?: string
      date?: string
    }) =>
      api<CheckInResult>(`/goals/${goalId}/check-in`, {
        method: 'POST',
        body: { amount, note, date },
      }),
    meta: { inlineErrors: true },
    onSuccess: ({ bonusEarned, goal, today }) => {
      const objective = goal.objective
      const unit = objective?.unit ? ` ${objective.unit}` : ''

      if (bonusEarned) {
        showSnackbar({
          title: t('toast.bonus', { count: bonusEarned }),
          description: t('toast.bonusDesc', { count: today.checkIns }),
          variant: 'success',
        })
      } else if (objective && !goal.doneToday) {
        const missing = Math.max(0, objective.todayTarget - objective.todayDone)
        showSnackbar({
          title: t('toast.advanceLogged'),
          description: t('toast.advanceMissing', { missing: `${formatNumber(missing)}${unit}` }),
          variant: 'success',
        })
      } else if (objective && goal.doneToday) {
        showSnackbar({
          title: objective.remaining === 0 ? t('toast.objectiveDone') : t('toast.todayDone'),
          description:
            objective.remaining > 0 && objective.currentPace !== objective.pace
              ? t('toast.recalibrated', { amount: `${formatNumber(objective.currentPace)}${unit}` })
              : t('toast.totalProgress', {
                  done: formatNumber(objective.completed),
                  total: `${formatNumber(objective.total)}${unit}`,
                }),
          variant: 'success',
        })
      }

      return refreshCheckInData()
    },
  })
}

export function useUndoGoalProgress() {
  return useMutation({
    mutationFn: (goalId: string) =>
      api<CheckInResult>(`/goals/${goalId}/check-in`, { method: 'DELETE' }),
    onSuccess: refreshCheckInData,
  })
}
