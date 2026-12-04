import { useState } from 'react'
import { Button, Typography } from '@mocha/design-system'
import { useT } from '@mocha-demo/messages'
import type { ActivityMonth } from '@mocha-demo/api-types'
import { MonthActivity } from './components/MonthActivity'

const MONTHS_PER_PAGE = 3

/** Recent activity, a few months at a time. */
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
