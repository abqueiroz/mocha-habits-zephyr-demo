import { ProgressBar, Typography } from '@mocha/design-system'
import { formatNumber, weekdayName } from '@mocha-demo/i18n'
import { SectionCard } from '@mocha-demo/ui'
import { performanceText } from '../../../i18n'

/** Check-ins per weekday, each as a design-system ProgressBar against the strongest day. */
export function WeekdayChart({ weekdays }: { weekdays: number[] }) {
  const t = performanceText.useT()
  const max = Math.max(...weekdays, 1)
  const best = weekdays.indexOf(Math.max(...weekdays))
  const total = weekdays.reduce((sum, count) => sum + count, 0)

  return (
    <SectionCard title={t('weekdays.title')} description={t('weekdays.description')}>
      <div className="flex flex-col gap-2.5">
        {weekdays.map((count, weekday) => (
          <div key={weekday} className="grid grid-cols-[3rem_1fr_3.5rem] items-center gap-3">
            <Typography as="span" variant="body-2" weight={weekday === best && total > 0 ? 'medium' : undefined} color={weekday === best && total > 0 ? undefined : 'secondary'}>
              {weekdayName(weekday)}
            </Typography>
            <ProgressBar value={count} max={max} size="sm" aria-label={weekdayName(weekday, 'long')} />
            <Typography as="span" variant="body-2" color="secondary" className="text-right tabular-nums">
              {formatNumber(count)}
            </Typography>
          </div>
        ))}
      </div>
      {total > 0 && (
        <Typography as="p" variant="body-2" color="secondary">
          {t('weekdays.best', { day: weekdayName(best, 'long') })}
        </Typography>
      )}
    </SectionCard>
  )
}
