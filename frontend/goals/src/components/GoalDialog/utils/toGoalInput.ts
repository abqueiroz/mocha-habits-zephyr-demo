import type { Goal, GoalInput } from '@mocha-demo/api-types'

/** The form's starting values for a goal being edited. */
export const toGoalInput = (goal: Goal): GoalInput => ({
  title: goal.title,
  description: goal.description,
  period: goal.period,
  target: goal.target,
  visibility: goal.visibility,
  endDate: goal.endDate,
  objective: goal.objective
    ? {
        total: goal.objective.total,
        pace: goal.objective.pace,
        unit: goal.objective.unit,
      }
    : null,
})
