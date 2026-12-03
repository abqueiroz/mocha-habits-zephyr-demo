import { useMemo, useState } from 'react'
import {
  Button,
  Checkbox,
  Chip,
  FormTextInput,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Typography,
} from '@mocha/design-system'
import {
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  History,
  MessageSquarePlus,
  Plus,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { shiftDate } from '@mocha-demo/messages'
import type { Goal, HomeProfile } from '@mocha-demo/api-types'
import { LazyGoalDialog } from '../goals/lazy-goal-dialog'
import { GoalProgressDialog } from '../goals/goal-progress-dialog'
import { GoalRow } from '../goals/goal-row'
import { toggleTodayCheckIn, usePendingCheckIns, useToggleCheckIn } from '../goals/goals-api'
import { openOnboardingTour } from '@mocha-demo/state'
import { useT } from '@mocha-demo/messages'

/** The period's target was met on another day, so there is nothing left to check in. */
const periodDone = (goal: Goal) => goal.progress.completed && !goal.doneToday

function BonusMeter({ profile }: { profile: HomeProfile }) {
  const [expanded, setExpanded] = useState(false)
  const { today, bonusTiers } = profile
  const { nextTier } = today
  const missing = nextTier ? nextTier.checkIns - today.checkIns : 0
  const t = useT('home')

  return (
    <div className="rounded-xl border border-outline-1/80 bg-surface-2/45">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-surface-2/80"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 shrink-0 text-warning-bold" aria-hidden />
          <Typography as="span" variant="body-2" weight="medium">
            {today.bonus > 0
              ? t('today.bonusToday', { count: today.bonus })
              : t('today.bonusCombo')}
          </Typography>
          <div className="hidden items-center gap-1 sm:flex" aria-hidden>
            {bonusTiers.map((tier) => {
              const reached = today.checkIns >= tier.checkIns
              return (
                <span
                  key={tier.checkIns}
                  className={`h-1.5 w-5 rounded-full ${
                    reached ? 'bg-heat-4' : 'bg-surface-3'
                  }`}
                />
              )
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Typography as="span" variant="caption" color="secondary">
            {nextTier
              ? t('today.missing', { count: missing, bonus: nextTier.bonus })
              : t('today.maxBonus')}
          </Typography>
          <ChevronDown
            className={`size-4 text-content-secondary transition-transform duration-200 ${
              expanded ? 'rotate-180' : ''
            }`}
            aria-hidden
          />
        </div>
      </button>

      {expanded && (
        <ol
          className="grid grid-cols-3 gap-2 border-t border-outline-1/70 px-3.5 py-3"
          aria-label={t('today.tiers')}
        >
          {bonusTiers.map((tier) => {
            const reached = today.checkIns >= tier.checkIns
            return (
              <li key={tier.checkIns} className="flex flex-col gap-1">
                <span
                  className={`block h-2 rounded-full ${
                    reached ? 'bg-heat-4' : 'bg-heat-0'
                  }`}
                />
                <Typography
                  as="span"
                  variant="caption"
                  color={reached ? 'primary' : 'secondary'}
                >
                  {t('today.tier', { count: tier.checkIns, bonus: tier.bonus })}
                </Typography>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}

function QuickNotePopover({
  goal,
  onSave,
}: {
  goal: Goal
  onSave: (note: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState(goal.todayNote ?? '')
  const t = useT(['home', 'common'])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="text"
          size="icon-sm"
          title={goal.todayNote ? t('today.noteTitle', { note: goal.todayNote }) : t('today.addNote')}
          aria-label={t('today.noteFor', { title: goal.title })}
        >
          <MessageSquarePlus
            className={`size-4 ${goal.todayNote ? 'text-primary-main' : ''}`}
            aria-hidden
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={6}
        className="w-72 flex-col items-stretch gap-2.5 rounded-xl border border-outline-1 p-3"
      >
        <Typography as="p" variant="caption" weight="semibold">
          {t('today.completeWithNote')}
        </Typography>
        <FormTextInput
          size="full"
          placeholder={t('today.notePlaceholder')}
          maxLength={280}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <div className="flex justify-end gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="text"
            onClick={() => setOpen(false)}
          >
            {t('common:actions.cancel')}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              onSave(note.trim())
              setOpen(false)
            }}
          >
            {t('today.save')}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export function TodayPanel({ profile }: { profile: HomeProfile }) {
  const t = useT('home')
  const [creating, setCreating] = useState(false)
  const [showCompleted, setShowCompleted] = useState(false)
  const [showYesterday, setShowYesterday] = useState(false)
  const [advancingState, setAdvancingState] = useState<{
    id: string
    date?: string
  }>()
  const toggle = useToggleCheckIn()
  const pending = usePendingCheckIns()
  const goals = profile.goals.filter((goal) => goal.canCheckIn)
  const pendingGoals = goals.filter(
    (goal) => !goal.doneToday && !goal.progress.completed,
  )
  const completedGoals = goals.filter(
    (goal) => goal.doneToday || goal.progress.completed,
  )
  const done = goals.filter((goal) => goal.doneToday).length
  const advancing = profile.goals.find((goal) => goal.id === advancingState?.id)

  const yesterdayIso = shiftDate(profile.today.date, -1)

  const missedYesterdayGoals = useMemo(
    () => profile.goals.filter((goal) => goal.canCheckInYesterday),
    [profile.goals],
  )

  const handleCheckChange = (goal: Goal) => {
    if (goal.objective) {
      setAdvancingState({ id: goal.id })
      return
    }
    toggleTodayCheckIn(goal)
  }

  const renderGoalItem = (goal: Goal) => (
    <GoalRow
      key={goal.id}
      goal={goal}
      leading={
        <Checkbox
          checked={goal.doneToday || goal.progress.completed}
          disabled={pending.has(goal.id) || periodDone(goal)}
          title={
            periodDone(goal)
              ? t('today.periodDone')
              : undefined
          }
          aria-label={t('today.complete', { title: goal.title })}
          onCheckedChange={() => handleCheckChange(goal)}
        />
      }
      actions={
        <div className="flex items-center gap-1">
          {!goal.objective && !periodDone(goal) && (
            <QuickNotePopover
              goal={goal}
              onSave={(note) =>
                toggle.mutate({
                  goal: { ...goal, doneToday: false },
                  note,
                })
              }
            />
          )}
          {goal.objective && !periodDone(goal) && (
            <Button
              variant="text"
              size="sm"
              aria-label={t('today.advanceIn', { title: goal.title })}
              leftIcon={<TrendingUp className="size-4" aria-hidden />}
              onClick={() => setAdvancingState({ id: goal.id })}
            >
              <span className="hidden sm:inline">{t('today.advance')}</span>
            </Button>
          )}
        </div>
      }
    />
  )

  const completedExpanded = showCompleted || pendingGoals.length === 0

  return (
    <section className="flex flex-col gap-3.5 rounded-2xl border border-outline-1 bg-surface-1 p-4 sm:p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Typography as="h2" variant="h3">
            {t('today.title')}
          </Typography>
          <Typography as="p" variant="caption" color="secondary">
            {goals.length > 0
              ? t('today.summary', {
                  done,
                  count: goals.length,
                  pending: t('today.pending', { count: pendingGoals.length }),
                })
              : t('today.noGoals')}
          </Typography>
        </div>
        <Button
          size="sm"
          leftIcon={<Plus className="size-4" aria-hidden />}
          onClick={() => setCreating(true)}
        >
          {t('today.newGoal')}
        </Button>
      </div>

      {goals.length > 0 && <BonusMeter profile={profile} />}

      {goals.length > 0 ? (
        <div className="flex flex-col gap-3">
          {pendingGoals.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {pendingGoals.map(renderGoalItem)}
            </ul>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-success-main/35 bg-success-subtle/25 px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-success-bold" aria-hidden />
                <Typography as="p" variant="body-2" weight="medium">
                  {t('today.allDone')}
                </Typography>
              </div>
              <Chip
                size="sm"
                variant="subtle"
                color="success"
                label={t('today.allDoneChip')}
              />
            </div>
          )}

          {completedGoals.length > 0 && (
            <div className="rounded-xl border border-outline-1/80 bg-surface-2/30">
              <button
                type="button"
                aria-expanded={completedExpanded}
                onClick={() => setShowCompleted((prev) => !prev)}
                className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-surface-2/60"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className="size-4 text-success-bold"
                    aria-hidden
                  />
                  <Typography as="span" variant="body-2" weight="medium">
                    {t('today.completed', { count: completedGoals.length })}
                  </Typography>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-content-secondary">
                  <span>{completedExpanded ? t('today.hide') : t('today.show')}</span>
                  <ChevronDown
                    className={`size-4 transition-transform duration-200 ${
                      completedExpanded ? 'rotate-180' : ''
                    }`}
                    aria-hidden
                  />
                </div>
              </button>

              {completedExpanded && (
                <ul className="flex flex-col gap-2 border-t border-outline-1/70 p-3">
                  {completedGoals.map(renderGoalItem)}
                </ul>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-outline-1 bg-surface-2/30 p-6 text-center">
          <Typography as="p" variant="body-2" color="secondary">
            {t('today.emptyText')}
          </Typography>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              size="sm"
              leftIcon={<Plus className="size-4" aria-hidden />}
              onClick={() => setCreating(true)}
            >
              {t('today.createFirst')}
            </Button>
            <Button
              size="sm"
              variant="outlined-secondary"
              leftIcon={<HelpCircle className="size-4" aria-hidden />}
              onClick={openOnboardingTour}
            >
              {t('today.seeHow')}
            </Button>
          </div>
        </div>
      )}

      {missedYesterdayGoals.length > 0 && (
        <div className="rounded-xl border border-outline-1 bg-surface-2/40">
          <button
            type="button"
            aria-expanded={showYesterday}
            onClick={() => setShowYesterday((prev) => !prev)}
            className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-surface-2/70"
          >
            <div className="flex items-center gap-2">
              <History className="size-4 text-warning-bold" aria-hidden />
              <Typography as="span" variant="body-2" weight="medium">
                {t('today.yesterday')}
              </Typography>
              <Chip
                size="sm"
                variant="subtle"
                color="warning"
                label={t('today.available', { count: missedYesterdayGoals.length })}
              />
            </div>
            <ChevronDown
              className={`size-4 text-content-secondary transition-transform duration-200 ${
                showYesterday ? 'rotate-180' : ''
              }`}
              aria-hidden
            />
          </button>

          {showYesterday && (
            <div className="flex flex-col gap-2.5 border-t border-outline-1/70 p-3.5">
              <Typography as="p" variant="caption" color="secondary">
                {t('today.yesterdayHint')}
              </Typography>
              <div className="flex flex-wrap gap-2">
                {missedYesterdayGoals.map((goal) => (
                  <Button
                    key={goal.id}
                    size="sm"
                    variant="outlined-secondary"
                    className="max-w-full"
                    title={t('today.completeYesterday', { title: goal.title })}
                    disabled={pending.has(goal.id)}
                    leftIcon={<History className="size-3.5" aria-hidden />}
                    onClick={() => {
                      if (goal.objective) {
                        setAdvancingState({ id: goal.id, date: yesterdayIso })
                      } else {
                        toggle.mutate({ goal, date: yesterdayIso })
                      }
                    }}
                  >
                    <span className="truncate">{t('today.completeQuoted', { title: goal.title })}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <LazyGoalDialog open={creating} onOpenChange={setCreating} />
      <GoalProgressDialog
        open={Boolean(advancing)}
        goal={advancing}
        date={advancingState?.date}
        onOpenChange={(open) => !open && setAdvancingState(undefined)}
      />
    </section>
  )
}
