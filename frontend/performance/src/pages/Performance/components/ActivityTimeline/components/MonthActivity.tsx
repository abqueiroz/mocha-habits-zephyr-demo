import { Typography } from '@mocha/design-system'
import { Plus, SquareCheckBig } from 'lucide-react'
import { formatDay, formatMonth, useT } from '@mocha-demo/messages'
import type { ActivityMonth } from '@mocha-demo/api-types'
import { GoalTitle } from './GoalTitle'
import { TimelineEntry } from './TimelineEntry'

/** A month: the check-ins per goal and the goals created. */
export function MonthActivity({ month, checkIns, created }: ActivityMonth) {
  const largest = Math.max(...checkIns.goals.map(({ count }) => count), 1)
  const t = useT('profile')

  return (
    <section className="mb-2">
      <div className="mb-3 flex items-center gap-3">
        <Typography as="h3" variant="body-2" weight="semibold">
          {formatMonth(month)}
        </Typography>
        <span className="h-px flex-1 bg-outline-2" />
      </div>
      <ul>
        {checkIns.total > 0 && (
          <TimelineEntry
            icon={<SquareCheckBig className="size-4" aria-hidden />}
            title={t('timeline.completed', {
              checkIns: t('timeline.checkIns', { count: checkIns.total }),
              goals: t('timeline.goals', { count: checkIns.goals.length }),
            })}
          >
            {checkIns.goals.map((goal) => (
              <li
                key={goal.id}
                className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-3"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <GoalTitle title={goal.title} visibility={goal.visibility} />
                  <Typography as="span" variant="caption" color="secondary" className="shrink-0">
                    {t('timeline.checkIns', { count: goal.count })}
                  </Typography>
                </div>
                <span
                  className="h-2 rounded-full bg-heat-3"
                  style={{ width: `${(goal.count / largest) * 100}%` }}
                />
              </li>
            ))}
          </TimelineEntry>
        )}
        {created.length > 0 && (
          <TimelineEntry
            icon={<Plus className="size-4" aria-hidden />}
            title={t('timeline.created', { goals: t('timeline.goals', { count: created.length }) })}
          >
            {created.map((goal) => (
              <li key={goal.id} className="flex items-center justify-between gap-3">
                <GoalTitle title={goal.title} visibility={goal.visibility} />
                <Typography as="span" variant="caption" color="secondary" className="shrink-0">
                  {formatDay(goal.date)}
                </Typography>
              </li>
            ))}
          </TimelineEntry>
        )}
      </ul>
    </section>
  )
}
