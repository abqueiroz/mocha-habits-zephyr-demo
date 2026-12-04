import { fixedT, formatDay } from '@mocha-demo/messages'
import type { Contribution, ContributionGoal, Profile } from '@mocha-demo/api-types'

const t = fixedT('profile')

/** The graph cell's tooltip. */
export function contributionTooltip(date: string, day?: Contribution) {
  return t('view.tooltip', {
    amount: day ? t('view.tooltipGoals', { count: day.count }) : t('view.tooltipNone'),
    date: formatDay(date),
    bonus: day?.bonus ? t('view.tooltipBonus', { count: day.bonus }) : '',
  })
}

/** Joins a day's goal references with the profile's goal list. */
export function dayGoals(profile: Profile, day?: Contribution): ContributionGoal[] {
  return (day?.goals ?? []).map(({ goal, amount, note }) => ({
    ...profile.contributionGoals[goal],
    amount: amount ?? null,
    note: note ?? '',
  }))
}

/** The graph's heading: check-ins in the last 12 months, or in the picked year. */
export function graphTitle({ contributions, year }: Profile) {
  const total = contributions.reduce((sum, { count }) => sum + count, 0)
  return year
    ? t('view.graphTitleYear', { count: total, year })
    : t('view.graphTitle12', { count: total })
}
