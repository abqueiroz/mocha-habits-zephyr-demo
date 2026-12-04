import { Typography } from '@mocha/design-system'
import { Target } from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'
import { ObjectiveCard } from './components/ObjectiveCard'

/** The goals with a numeric target. Hidden when there are none. */
export function ObjectivePerformanceSection({ goals }: { goals: Goal[] }) {
  const objectiveGoals = goals.filter((goal) => goal.objective !== null)
  const t = useT('profile')
  if (objectiveGoals.length === 0) return null

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-outline-1 bg-surface-1 p-5">
      <div>
        <div className="flex items-center gap-2">
          <Target className="size-5 text-primary-main" aria-hidden />
          <Typography as="h2" variant="h3">
            {t('performance.objectives')}
          </Typography>
        </div>
        <Typography as="p" variant="caption" color="secondary" className="mt-0.5">
          {t('performance.objectivesHint')}
        </Typography>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {objectiveGoals.map((goal) => (
          <ObjectiveCard key={goal.id} goal={goal} objective={goal.objective!} />
        ))}
      </div>
    </section>
  )
}
