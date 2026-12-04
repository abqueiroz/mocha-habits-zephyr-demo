import { translate } from '@mocha-demo/messages'
import type { GoalInput, GoalObjectiveInput } from '@mocha-demo/api-types'

export const TITLE_MAX_LENGTH = 80
export const DESCRIPTION_MAX_LENGTH = 500
export const UNIT_MAX_LENGTH = 30
export const OBJECTIVE_MAX_TOTAL = 1_000_000

export const defaultObjective = (): GoalObjectiveInput => ({
  total: 200,
  pace: 10,
  unit: translate('goals:dialog.defaultUnit'),
})

export const emptyGoal: GoalInput = {
  title: '',
  description: '',
  period: 'daily',
  target: 1,
  visibility: 'private',
  endDate: null,
  objective: null,
}

export interface QuickSuggestion {
  label: string
  input: GoalInput
}

/** Built on use, so they come in the language the app is in. */
export const quickSuggestions = (): QuickSuggestion[] => [
  {
    label: translate('goals:dialog.suggestions.read.label'),
    input: {
      title: translate('goals:dialog.suggestions.read.title'),
      description: '',
      period: 'daily',
      target: 1,
      visibility: 'private',
      endDate: null,
      objective: defaultObjective(),
    },
  },
  {
    label: translate('goals:dialog.suggestions.water.label'),
    input: {
      title: translate('goals:dialog.suggestions.water.title'),
      description: '',
      period: 'daily',
      target: 1,
      visibility: 'private',
      endDate: null,
      objective: null,
    },
  },
  {
    label: translate('goals:dialog.suggestions.workout.label'),
    input: {
      title: translate('goals:dialog.suggestions.workout.title'),
      description: '',
      period: 'weekly',
      target: 4,
      visibility: 'public',
      endDate: null,
      objective: null,
    },
  },
]
