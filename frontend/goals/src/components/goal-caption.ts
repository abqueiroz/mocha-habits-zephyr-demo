import type { GoalView } from '@mocha-demo/api-types'
import { common } from '@mocha-demo/i18n'
import { goalsText } from '../i18n'

/** "Todo dia" or "3× por semana". */
export function cadenceLabel(goal: Pick<GoalView, 'period' | 'target'>) {
  return goal.period === 'daily'
    ? common.t('cadence.daily')
    : common.t(`cadence.${goal.period}`, { count: goal.target })
}

/** "2/3 nesta semana"; nothing for a daily goal, whose checkbox says it all. */
export function progressLabel(goal: GoalView) {
  if (goal.period === 'daily') return null
  return goalsText.t(`progress.${goal.period}`, { count: goal.progress.count, target: goal.progress.target })
}
