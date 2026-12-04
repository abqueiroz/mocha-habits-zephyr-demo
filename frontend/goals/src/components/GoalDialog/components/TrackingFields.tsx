import { Chip, FormTextInput, SegmentButton, Typography } from '@mocha/design-system'
import { formatNumber, useT } from '@mocha-demo/messages'
import type { GoalInput, GoalObjectiveInput } from '@mocha-demo/api-types'
import { OBJECTIVE_MAX_TOTAL, UNIT_MAX_LENGTH, defaultObjective } from '../constants'

interface TrackingFieldsProps {
  objective: GoalInput['objective']
  plannedSessions: number
  error?: string
  onChange: (changes: Partial<GoalInput>) => void
  onObjectiveChange: (changes: Partial<GoalObjectiveInput>) => void
}

/** How the goal is tracked: a simple check-in, or a numeric target with its pace. */
export function TrackingFields({
  objective,
  plannedSessions,
  error,
  onChange,
  onObjectiveChange,
}: TrackingFieldsProps) {
  const t = useT('goals')

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-col gap-1.5">
        <Typography as="span" variant="caption" color="secondary">
          {t('dialog.trackingLabel')}
        </Typography>
        <SegmentButton
          fullWidth
          size="sm"
          options={[
            { value: 'simple', label: t('dialog.trackingSimple') },
            { value: 'objective', label: t('dialog.trackingObjective') },
          ]}
          value={objective ? 'objective' : 'simple'}
          onChange={(mode) =>
            onChange({
              objective: mode === 'objective' ? defaultObjective() : null,
            })
          }
        />
      </div>

      {objective && (
        <div className="flex flex-col gap-3 rounded-xl border border-outline-1 bg-surface-2/40 p-3.5">
          <div className="grid gap-2.5 sm:grid-cols-3">
            <FormTextInput
              size="full"
              label={t('dialog.perCheckIn')}
              type="number"
              min={1}
              max={objective.total}
              value={objective.pace}
              onChange={(event) =>
                onObjectiveChange({ pace: event.target.valueAsNumber || 1 })
              }
            />
            <FormTextInput
              size="full"
              label={t('dialog.objectiveTotal')}
              type="number"
              min={1}
              max={OBJECTIVE_MAX_TOTAL}
              value={objective.total}
              onChange={(event) =>
                onObjectiveChange({
                  total: event.target.valueAsNumber || 1,
                })
              }
            />
            <FormTextInput
              size="full"
              label={t('dialog.unit')}
              placeholder={t('dialog.unitPlaceholder')}
              maxLength={UNIT_MAX_LENGTH}
              value={objective.unit}
              onChange={(event) =>
                onObjectiveChange({ unit: event.target.value })
              }
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-1 px-3 py-2">
            <Typography as="span" variant="caption" color="secondary">
              {t('dialog.forecast')}
            </Typography>
            <Chip
              size="sm"
              variant="subtle"
              color="info"
              label={t('dialog.sessions', {
                count: plannedSessions,
                amount: `${formatNumber(objective.pace)}${objective.unit ? ` ${objective.unit}` : ''}`,
              })}
            />
          </div>
          {error && (
            <Typography as="p" variant="caption" color="error">
              {error}
            </Typography>
          )}
        </div>
      )}
    </div>
  )
}
