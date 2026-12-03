import { useState } from 'react'
import {
  Button,
  Chip,
  FormTextInput,
  ProgressBar,
  Typography,
} from '@mocha/design-system'
import {
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  RotateCcw,
  TrendingUp,
} from 'lucide-react'
import {
  FormDialog,
  FormDialogBody,
  FormDialogFooter,
} from '@mocha-demo/ui'
import { ApiError } from '@mocha-demo/api-client'
import { errorMessage } from '@mocha-demo/messages'
import { formatNumber } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'
import { useAdvanceGoal, useUndoGoalProgress } from './goals-api'
import { useT } from '@mocha-demo/messages'

interface GoalProgressDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  goal?: Goal
  date?: string
}

export function GoalProgressDialog({
  open,
  onOpenChange,
  goal,
  date,
}: GoalProgressDialogProps) {
  const t = useT('goals')
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      icon={TrendingUp}
      badge={
        date ? (
          <Chip
            size="sm"
            variant="subtle"
            color="warning"
            label={t('progress.yesterdayBadge')}
          />
        ) : undefined
      }
      title={goal ? t('progress.titleFor', { title: goal.title }) : t('progress.title')}
      description={date ? t('progress.descriptionYesterday') : t('progress.description')}
    >
      {open && goal?.objective && (
        <GoalProgressForm
          goal={goal}
          date={date}
          onClose={() => onOpenChange(false)}
        />
      )}
    </FormDialog>
  )
}

function MetricCard({
  label,
  value,
  highlight = false,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-outline-1 bg-surface-1 px-2.5 py-2 text-center">
      <Typography as="span" variant="caption" color="secondary">
        {label}
      </Typography>
      <Typography
        as="span"
        variant="body-2"
        weight="semibold"
        color={highlight ? 'success' : 'primary'}
        className="mt-0.5 tabular-nums"
      >
        {value}
      </Typography>
    </div>
  )
}

function GoalProgressForm({
  goal,
  date,
  onClose,
}: {
  goal: Goal
  date?: string
  onClose: () => void
}) {
  const t = useT(['goals', 'common'])
  const objective = goal.objective!
  const unit = objective.unit ? ` ${objective.unit}` : ''
  const missingToday = Math.max(0, objective.todayTarget - objective.todayDone)
  const defaultAmount =
    missingToday > 0
      ? missingToday
      : Math.max(1, objective.currentPace || objective.pace)

  const [amount, setAmount] = useState(defaultAmount)
  const [note, setNote] = useState(date ? '' : (goal.todayNote ?? ''))
  const advance = useAdvanceGoal()
  const undo = useUndoGoalProgress()

  const safeAmount = Math.max(0, amount)
  const nextTodayDone = objective.todayDone + safeAmount
  const nextCompleted = objective.completed + safeAmount
  const nextRemaining = Math.max(0, objective.total - nextCompleted)
  const totalPercent = Math.min(
    100,
    Math.round(
      (Math.min(nextCompleted, objective.total) / objective.total) * 100,
    ),
  )
  const willConfirmToday =
    nextTodayDone >= objective.todayTarget || nextCompleted >= objective.total

  const sessionsAfterToday = Math.max(
    1,
    objective.todayDone > 0
      ? objective.remainingCheckIns
      : Math.max(1, objective.remainingCheckIns - 1),
  )
  const nextPace =
    nextRemaining === 0
      ? 0
      : Math.min(
          nextRemaining,
          Math.max(1, Math.ceil(nextRemaining / sessionsAfterToday)),
        )

  const fieldErrors =
    advance.error instanceof ApiError ? advance.error.fieldErrors : {}

  const adjustAmount = (delta: number) => {
    advance.reset()
    setAmount((current) => Math.max(1, (current || 0) + delta))
  }

  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        advance.mutate(
          {
            goalId: goal.id,
            amount: safeAmount,
            note: note.trim() || undefined,
            date,
          },
          { onSuccess: onClose },
        )
      }}
    >
      <FormDialogBody className="gap-4">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
          <FormTextInput
            size="full"
            label={
              unit
                ? t('progress.amountLabelUnit', { unit: objective.unit })
                : t('progress.amountLabel')
            }
            type="number"
            min={1}
            max={1_000_000}
            value={amount}
            error={fieldErrors.amount?.[0]}
            onChange={(event) => {
              advance.reset()
              setAmount(event.target.valueAsNumber || 0)
            }}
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
          maxLength={280}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />

        <div className="flex flex-col gap-3.5 rounded-2xl border border-outline-1 bg-surface-2/60 p-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Typography
                  as="span"
                  variant="caption"
                  weight="medium"
                  color="secondary"
                >
                  {t('progress.todayGoal')}
                </Typography>
                <Chip
                  size="sm"
                  variant="subtle"
                  color={willConfirmToday ? 'success' : 'warning'}
                  label={willConfirmToday ? t('progress.confirmsDay') : t('progress.partial')}
                />
              </div>
              <Typography
                as="span"
                variant="caption"
                weight="semibold"
                color={willConfirmToday ? 'success' : 'primary'}
                className="tabular-nums"
              >
                {formatNumber(nextTodayDone)} /{' '}
                {formatNumber(objective.todayTarget)}
                {unit}
              </Typography>
            </div>
            <ProgressBar
              size="sm"
              value={Math.min(nextTodayDone, objective.todayTarget)}
              max={objective.todayTarget}
              aria-label={t('progress.todayProgressOf', { title: goal.title })}
            />
          </div>

          <div className="flex flex-col gap-1.5 border-t border-outline-1 pt-3">
            <div className="flex items-center justify-between gap-2">
              <Typography
                as="span"
                variant="caption"
                weight="medium"
                color="secondary"
              >
                {t('progress.totalObjective')}
              </Typography>
              <Typography
                as="span"
                variant="caption"
                weight="semibold"
                className="tabular-nums"
              >
                {formatNumber(Math.min(nextCompleted, objective.total))} /{' '}
                {formatNumber(objective.total)}
                {unit} ({totalPercent}%)
              </Typography>
            </div>
            <ProgressBar
              size="sm"
              value={Math.min(nextCompleted, objective.total)}
              max={objective.total}
              aria-label={t('progress.totalProgressOf', { title: goal.title })}
            />
          </div>

          <div className="grid grid-cols-3 gap-2 pt-0.5">
            <MetricCard
              label={t('progress.initialPace')}
              value={`${formatNumber(objective.pace)}${unit}`}
            />
            <MetricCard
              label={t('progress.newPace')}
              value={
                nextRemaining === 0
                  ? t('progress.completed')
                  : `${formatNumber(nextPace)}${unit}`
              }
              highlight={nextRemaining === 0 || nextPace < objective.pace}
            />
            <MetricCard
              label={t('progress.remaining')}
              value={`${formatNumber(nextRemaining)}${unit}`}
            />
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-surface-1 px-3 py-2">
            {willConfirmToday ? (
              <CheckCircle2
                className="size-4 shrink-0 text-success-bold"
                aria-hidden
              />
            ) : (
              <Clock
                className="size-4 shrink-0 text-warning-bold"
                aria-hidden
              />
            )}
            <Typography
              as="p"
              variant="caption"
              color={willConfirmToday ? 'success' : 'secondary'}
            >
              {nextRemaining === 0
                ? t('progress.completesAll')
                : willConfirmToday
                  ? t('progress.confirmsToday', {
                      sessions: formatNumber(sessionsAfterToday),
                      pace: `${formatNumber(nextPace)}${unit}`,
                    })
                  : t('progress.missingToday', {
                      amount: `${formatNumber(Math.max(0, objective.todayTarget - nextTodayDone))}${unit}`,
                    })}
            </Typography>
          </div>
        </div>

        {advance.isError && !fieldErrors.amount && (
          <Typography as="p" variant="body-2" color="error" role="alert">
            {errorMessage(advance.error)}
          </Typography>
        )}
      </FormDialogBody>

      <FormDialogFooter
        leading={
          objective.todayDone > 0 || goal.doneToday ? (
            <Button
              type="button"
              variant="text-error"
              size="sm"
              loading={undo.isPending}
              leftIcon={<RotateCcw className="size-4" aria-hidden />}
              onClick={() => undo.mutate(goal.id, { onSuccess: onClose })}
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
          {willConfirmToday ? t('progress.confirm') : t('progress.savePartial')}
        </Button>
      </FormDialogFooter>
    </form>
  )
}
