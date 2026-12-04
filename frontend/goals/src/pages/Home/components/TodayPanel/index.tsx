import { Button, Chip, Typography } from '@mocha/design-system'
import { CheckCircle2, Plus } from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import type { Goal, HomeProfile } from '@mocha-demo/api-types'
import { GoalProgressDialog, LazyGoalDialog } from '../../../../components'
import { BonusMeter } from './components/BonusMeter'
import { CompletedGoals } from './components/CompletedGoals'
import { TodayEmptyState } from './components/TodayEmptyState'
import { TodayGoalItem } from './components/TodayGoalItem'
import { YesterdayGoals } from './components/YesterdayGoals'
import { useTodayPanel } from './hooks/useTodayPanel'

/** Today's checklist: the goals to check in, the bonus combo and yesterday's leftovers. */
export function TodayPanel({ profile }: { profile: HomeProfile }) {
  const t = useT('home')
  const {
    goals,
    pendingGoals,
    completedGoals,
    done,
    missedYesterdayGoals,
    pending,
    handleCheckChange,
    completeWithNote,
    advance,
    completeYesterday,
    creating,
    setCreating,
    advancing,
    advancingDate,
    closeAdvancing,
    completedExpanded,
    toggleCompleted,
    yesterdayExpanded,
    toggleYesterday,
  } = useTodayPanel(profile)

  const renderGoalItem = (goal: Goal) => (
    <TodayGoalItem
      key={goal.id}
      goal={goal}
      checkInPending={pending.has(goal.id)}
      onCheckChange={() => handleCheckChange(goal)}
      onCompleteWithNote={(note) => completeWithNote(goal, note)}
      onAdvance={() => advance(goal)}
    />
  )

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
            <CompletedGoals
              count={completedGoals.length}
              expanded={completedExpanded}
              onToggle={toggleCompleted}
            >
              {completedGoals.map(renderGoalItem)}
            </CompletedGoals>
          )}
        </div>
      ) : (
        <TodayEmptyState onCreate={() => setCreating(true)} />
      )}

      {missedYesterdayGoals.length > 0 && (
        <YesterdayGoals
          goals={missedYesterdayGoals}
          expanded={yesterdayExpanded}
          onToggle={toggleYesterday}
          pending={pending}
          onComplete={completeYesterday}
        />
      )}

      <LazyGoalDialog open={creating} onOpenChange={setCreating} />
      <GoalProgressDialog
        open={Boolean(advancing)}
        goal={advancing}
        date={advancingDate}
        onOpenChange={(open) => !open && closeAdvancing()}
      />
    </section>
  )
}
