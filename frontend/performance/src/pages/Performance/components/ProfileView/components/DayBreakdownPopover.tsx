import {
  Chip,
  Popover,
  PopoverAnchor,
  PopoverContent,
  Typography,
} from '@mocha/design-system'
import { Check, Globe, Lock, Sparkles } from 'lucide-react'
import { formatDay, formatNumber, useT } from '@mocha-demo/messages'
import type { Contribution, ContributionGoal } from '@mocha-demo/api-types'
import type { SelectedCell } from '../hooks/useGraphSelection'

/** What a check-in is worth, before the day's bonus. */
const POINTS_PER_CHECK_IN = 10

interface DayBreakdownPopoverProps {
  selected: SelectedCell | null
  day?: Contribution
  goals: ContributionGoal[]
  onClose: () => void
}

/** A day picked on the graph: the goals done and the points they made. */
export function DayBreakdownPopover({ selected, day, goals, onClose }: DayBreakdownPopoverProps) {
  const t = useT('profile')
  return (
    <Popover open={Boolean(selected)} onOpenChange={(open) => !open && onClose()}>
      {selected && (
        <PopoverAnchor asChild>
          <span
            aria-hidden
            className="pointer-events-none absolute rounded-[3px] ring-2 ring-primary-bold ring-offset-1 ring-offset-surface-1"
            style={{
              left: selected.left,
              top: selected.top,
              width: selected.width,
              height: selected.height,
            }}
          />
        </PopoverAnchor>
      )}
      {selected && (
        <PopoverContent
          side="top"
          sideOffset={10}
          className="w-84 flex-col items-stretch gap-3.5 rounded-2xl border border-outline-1 p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <Typography as="p" variant="body-2" weight="semibold">
                {formatDay(selected.date)}
              </Typography>
              <Typography as="p" variant="caption" color="secondary">
                {day && day.count > 0
                  ? t('view.doneGoals', { count: day.count })
                  : t('view.noneDone')}
              </Typography>
            </div>
            {day && day.points > 0 && (
              <Chip
                size="sm"
                variant="subtle"
                color="success"
                label={t('view.points', { count: day.points })}
              />
            )}
          </div>

          {day && goals.length > 0 && (
            <>
              <ul className="flex flex-col gap-1.5" aria-label={t('view.doneGoalsList')}>
                {goals.map((goal) => {
                  const unit = goal.unit ? ` ${goal.unit}` : ''
                  const isPublic = goal.visibility === 'public'
                  return (
                    <li
                      key={goal.id}
                      className="flex items-center justify-between gap-2.5 rounded-xl bg-surface-2 px-3 py-2"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <span
                          className="flex size-6 shrink-0 items-center justify-center rounded-full bg-heat-1 text-heat-4"
                          aria-hidden
                        >
                          <Check className="size-3.5 stroke-[2.5]" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <Typography
                              as="span"
                              variant="caption"
                              weight="semibold"
                              className="truncate"
                            >
                              {goal.title}
                            </Typography>
                            {isPublic ? (
                              <Globe
                                className="size-3 shrink-0 text-text-secondary"
                                aria-label={t('view.public')}
                              />
                            ) : (
                              <Lock
                                className="size-3 shrink-0 text-text-secondary"
                                aria-label={t('view.private')}
                              />
                            )}
                          </div>
                          {goal.amount !== null && (
                            <Typography as="p" variant="caption" color="secondary">
                              {t('view.advance', { amount: `${formatNumber(goal.amount)}${unit}` })}
                            </Typography>
                          )}
                          {goal.note && (
                            <Typography
                              as="p"
                              variant="caption"
                              color="secondary"
                              className="mt-0.5 italic"
                            >
                              "{goal.note}"
                            </Typography>
                          )}
                        </div>
                      </div>
                      <Typography
                        as="span"
                        variant="caption"
                        weight="medium"
                        color="secondary"
                        className="shrink-0 tabular-nums"
                      >
                        {t('view.points', { count: POINTS_PER_CHECK_IN })}
                      </Typography>
                    </li>
                  )
                })}
              </ul>

              <div className="flex flex-col gap-1 rounded-xl border border-outline-1 px-3 py-2.5 tabular-nums">
                <div className="flex items-center justify-between">
                  <Typography as="span" variant="caption" color="secondary">
                    {t('view.checkIns', { count: day.count })}
                  </Typography>
                  <Typography as="span" variant="caption" color="secondary">
                    {t('view.points', { count: day.count * POINTS_PER_CHECK_IN })}
                  </Typography>
                </div>
                {day.bonus > 0 && (
                  <div className="flex items-center justify-between">
                    <Typography
                      as="span"
                      variant="caption"
                      color="secondary"
                      className="flex items-center gap-1"
                    >
                      <Sparkles className="size-3 text-warning-bold" aria-hidden />
                      {t('view.dayBonus')}
                    </Typography>
                    <Typography as="span" variant="caption" color="secondary">
                      {t('view.points', { count: day.bonus })}
                    </Typography>
                  </div>
                )}
                <div className="mt-1 flex items-center justify-between border-t border-outline-1 pt-1.5">
                  <Typography as="span" variant="caption" weight="semibold">
                    {t('view.dayTotal')}
                  </Typography>
                  <Typography
                    as="span"
                    variant="caption"
                    weight="semibold"
                    color="success"
                  >
                    {t('view.points', { count: day.points })}
                  </Typography>
                </div>
              </div>
            </>
          )}
        </PopoverContent>
      )}
    </Popover>
  )
}
