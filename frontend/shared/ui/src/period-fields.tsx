// From Mocha Habits (frontend/src/components/period-fields.tsx)
import { FormTextInput, SegmentButton, Typography } from '@mocha/design-system'
import { periodLabel, periodNounOf } from '@mocha-demo/messages'
import type { Period } from '@mocha-demo/api-types'
import { useT } from '@mocha-demo/messages'

const PERIODS: Period[] = ['daily', 'weekly', 'monthly']
const MAX_TARGET = { weekly: 7, monthly: 31 } as const

interface PeriodFieldsProps {
  period: Period
  target: number
  error?: string
  disabled?: boolean
  size?: 'sm' | 'default'
  onChange: (value: { period: Period; target: number }) => void
}

/** A target only applies to longer periods: a daily goal happens once a day. */
export function PeriodFields({
  period,
  target,
  error,
  disabled,
  size = 'sm',
  onChange,
}: PeriodFieldsProps) {
  const t = useT('components')
  const changePeriod = (next: string) => {
    const value = next as Period
    const max = value === 'daily' ? 1 : MAX_TARGET[value]
    onChange({ period: value, target: Math.min(Math.max(target, 1), max) })
  }

  return (
    <div
      className={
        period !== 'daily'
          ? 'grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_168px]'
          : 'flex flex-col gap-1.5'
      }
    >
      <div className="flex flex-col gap-1.5">
        <Typography as="span" variant="caption" color="secondary">
          {t('periodFields.periodicity')}
        </Typography>
        {disabled ? (
          <Typography as="p" variant="body-2">
            {periodLabel(period)}
          </Typography>
        ) : (
          <SegmentButton
            fullWidth
            size={size}
            options={PERIODS.map((value) => ({
              value,
              label: periodLabel(value),
            }))}
            value={period}
            onChange={changePeriod}
          />
        )}
      </div>
      {period !== 'daily' && (
        <FormTextInput
          size="full"
          label={t('periodFields.timesPer', { noun: periodNounOf(period) })}
          type="number"
          min={1}
          max={MAX_TARGET[period]}
          value={target}
          disabled={disabled}
          error={error}
          onChange={(event) =>
            onChange({ period, target: event.target.valueAsNumber || 1 })
          }
        />
      )}
    </div>
  )
}
