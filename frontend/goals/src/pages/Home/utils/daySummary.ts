import type { HomeProfile } from '@mocha-demo/api-types'

/** Today's numbers for the KPI cards. */
export function getDaySummary(profile: HomeProfile) {
  const activeGoals = profile.goals.filter((goal) => goal.canCheckIn)
  const doneGoalsCount = activeGoals.filter((goal) => goal.doneToday).length
  const pendingGoalsCount = activeGoals.length - doneGoalsCount
  const dayComplete = pendingGoalsCount === 0 && activeGoals.length > 0
  const dayCompletionPct =
    activeGoals.length > 0
      ? Math.round((doneGoalsCount / activeGoals.length) * 100)
      : 0

  const objectiveGoalsToday = activeGoals.filter(
    (goal) => goal.objective !== null,
  )
  const objectiveDoneToday = objectiveGoalsToday.filter(
    (goal) => goal.doneToday,
  ).length

  return {
    activeCount: activeGoals.length,
    doneGoalsCount,
    pendingGoalsCount,
    dayComplete,
    dayCompletionPct,
    objectiveCount: objectiveGoalsToday.length,
    objectiveDoneToday,
  }
}

/** A streak shield covers today. */
export function isTodayFrozen(profile: HomeProfile) {
  return Boolean(profile.streakShields?.frozenDates.includes(profile.today.date))
}
