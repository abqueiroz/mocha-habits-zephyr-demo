import { useState, type ReactNode } from 'react'
import { Button, Typography } from '@mocha/design-system'
import { Lock, Plus, SquareCheckBig } from 'lucide-react'
import { formatDay, formatMonth } from '@mocha-demo/messages'
import type { ActivityMonth, Visibility } from '@mocha-demo/api-types'
import { useT } from '@mocha-demo/messages'

const MONTHS_PER_PAGE = 3

function TimelineEntry({
  icon,
  title,
  children,
}: {
  icon: ReactNode
  title: string
  children: ReactNode
}) {
  return (
    <li className="relative flex gap-3 pb-6 before:absolute before:top-9 before:bottom-0 before:left-[17px] before:w-px before:bg-outline-2 last:pb-2 last:before:hidden">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-3 text-text-secondary">
        {icon}
      </span>
      <div className="min-w-0 flex-1 pt-1.5">
        <Typography as="h3" variant="body-1" weight="medium">
          {title}
        </Typography>
        <ul className="mt-2 flex flex-col gap-2">{children}</ul>
      </div>
    </li>
  )
}

function GoalTitle({ title, visibility }: { title: string; visibility: Visibility }) {
  const t = useT('profile')
  return (
    <Typography as="span" variant="body-2" className="flex min-w-0 items-center gap-1.5">
      {visibility === 'private' && (
        <Lock className="size-3.5 shrink-0 text-text-secondary" aria-label={t('timeline.privateGoal')} />
      )}
      <span className="truncate">{title}</span>
    </Typography>
  )
}

function MonthActivity({ month, checkIns, created }: ActivityMonth) {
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

export function ActivityTimeline({ activity }: { activity: ActivityMonth[] }) {
  const [visibleMonths, setVisibleMonths] = useState(MONTHS_PER_PAGE)
  const t = useT('profile')

  if (activity.length === 0) {
    return (
      <Typography as="p" variant="body-2" color="secondary">
        {t('timeline.empty')}
      </Typography>
    )
  }

  return (
    <>
      {activity.slice(0, visibleMonths).map((month) => (
        <MonthActivity key={month.month} {...month} />
      ))}
      {visibleMonths < activity.length && (
        <Button
          variant="outlined-secondary"
          className="mt-2 w-full"
          onClick={() => setVisibleMonths((count) => count + MONTHS_PER_PAGE)}
        >
          {t('timeline.showMore')}
        </Button>
      )}
    </>
  )
}
