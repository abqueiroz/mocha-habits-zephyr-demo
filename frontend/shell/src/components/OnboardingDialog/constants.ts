import {
  BookOpen,
  CheckCircle2,
  Droplets,
  Dumbbell,
  Flame,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react'
import type { GoalInput } from '@mocha-demo/api-types'
import type { T } from '@mocha-demo/messages'

export interface StarterPreset {
  id: string
  icon: typeof BookOpen
  badge: string
  input: GoalInput
}

/** Built when the tour opens, so the goals come in the app's language. */
export const starterPresets = (t: T<'onboarding'>): StarterPreset[] => [
  {
    id: 'starter-reading',
    icon: BookOpen,
    badge: t('presets.reading.badge'),
    input: {
      title: t('presets.reading.title'),
      description: t('presets.reading.description'),
      period: 'daily',
      target: 1,
      visibility: 'public',
      endDate: null,
      objective: { total: 200, pace: 10, unit: t('presets.reading.unit') },
    },
  },
  {
    id: 'starter-water',
    icon: Droplets,
    badge: t('presets.water.badge'),
    input: {
      title: t('presets.water.title'),
      description: t('presets.water.description'),
      period: 'daily',
      target: 1,
      visibility: 'private',
      endDate: null,
      objective: null,
    },
  },
  {
    id: 'starter-workout',
    icon: Dumbbell,
    badge: t('presets.workout.badge'),
    input: {
      title: t('presets.workout.title'),
      description: t('presets.workout.description'),
      period: 'weekly',
      target: 4,
      visibility: 'public',
      endDate: null,
      objective: null,
    },
  },
  {
    id: 'starter-focus',
    icon: Zap,
    badge: t('presets.focus.badge'),
    input: {
      title: t('presets.focus.title'),
      description: t('presets.focus.description'),
      period: 'daily',
      target: 1,
      visibility: 'private',
      endDate: null,
      objective: { total: 600, pace: 30, unit: 'min' },
    },
  },
]

export const STEPS = [
  { id: 'welcome', icon: Sparkles },
  { id: 'goals', icon: Target },
  { id: 'streaks', icon: Flame },
  { id: 'start', icon: CheckCircle2 },
] as const

export type OnboardingStep = (typeof STEPS)[number]
