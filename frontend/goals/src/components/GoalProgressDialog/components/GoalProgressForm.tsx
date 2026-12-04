import { Button, FormTextInput, Typography } from '@mocha/design-system'
import { Minus, Plus, RotateCcw } from 'lucide-react'
import { FormDialogBody, FormDialogFooter } from '@mocha-demo/ui'
import { errorMessage, useT } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'
import { useGoalProgressForm } from '../hooks/useGoalProgressForm'
import { ProgressPreview } from './ProgressPreview'

const AMOUNT_MAX = 1_000_000
const NOTE_MAX_LENGTH = 280

interface GoalProgressFormProps {
  goal: Goal
  date?: string
  onClose: () => void
}

export function GoalProgressForm({ goal, date, onClose }: GoalProgressFormProps) {
  const t = useT(['goals', 'common'])
  const {
    objective,
    amount,
    safeAmount,
    changeAmount,
    adjustAmount,
    note,
    setNote,
    forecast,
    fieldErrors,
    advance,
    undo,
    canResetToday,
    handleSubmit,
    resetToday,
  } = useGoalProgressForm({ goal, date, onClose })

  return (
    <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
      <FormDialogBody className="gap-4">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
          <FormTextInput
            size="full"
            label={
              objective.unit
                ? t('progress.amountLabelUnit', { unit: objective.unit })
                : t('progress.amountLabel')
            }
            type="number"
            min={1}
            max={AMOUNT_MAX}
            value={amount}
            error={fieldErrors.amount?.[0]}
            onChange={(event) => changeAmount(event.target.valueAsNumber || 0)}
          />
          <div className="flex items-center gap-1 pb-0.5">
            <Button
              type="button"
              variant="outlined-secondary"
              size="icon-sm"
              aria-label={t('progress.decrease')}
              disabled={safeAmount <= 1}
              onClick={() => adjustAmount(-1)}
            >
              <Minus className="size-4" aria-hidden />
            </Button>
            <Button
              type="button"
              variant="outlined-secondary"
              size="icon-sm"
              aria-label={t('progress.increase')}
              onClick={() => adjustAmount(1)}
            >
              <Plus className="size-4" aria-hidden />
            </Button>
            <Button
              type="button"
              variant="outlined-secondary"
              size="sm"
              onClick={() => adjustAmount(5)}
            >
              +5
            </Button>
          </div>
        </div>

        <FormTextInput
          size="full"
          label={t('progress.noteLabel')}
          placeholder={t('progress.notePlaceholder')}
          maxLength={NOTE_MAX_LENGTH}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />

        <ProgressPreview goal={goal} objective={objective} forecast={forecast} />

        {advance.isError && !fieldErrors.amount && (
          <Typography as="p" variant="body-2" color="error" role="alert">
            {errorMessage(advance.error)}
          </Typography>
        )}
      </FormDialogBody>

      <FormDialogFooter
        leading={
          canResetToday ? (
            <Button
              type="button"
              variant="text-error"
              size="sm"
              loading={undo.isPending}
              leftIcon={<RotateCcw className="size-4" aria-hidden />}
              onClick={resetToday}
            >
              {t('progress.resetToday')}
            </Button>
          ) : undefined
        }
      >
        <Button type="button" variant="text" onClick={onClose}>
          {t('common:actions.cancel')}
        </Button>
        <Button
          type="submit"
          loading={advance.isPending}
          disabled={safeAmount < 1}
        >
          {forecast.willConfirmToday ? t('progress.confirm') : t('progress.savePartial')}
        </Button>
      </FormDialogFooter>
    </form>
  )
}
