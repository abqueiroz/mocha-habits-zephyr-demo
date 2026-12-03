// From Mocha Habits (frontend/src/features/profile/profile-view.tsx), without
// the "person not found" state: this demo only shows its own profile.
import { useRef, useState, type MouseEvent, type ReactNode } from 'react'
import {
  Button,
  Chip,
  ContributionGraph,
  Popover,
  PopoverAnchor,
  PopoverContent,
  Skeleton,
  Typography,
} from '@mocha/design-system'
import { Check, Globe, Lock, Sparkles } from 'lucide-react'
import { ErrorState } from '@mocha-demo/ui'
import { currentLanguage } from '@mocha-demo/i18n'
import { formatDay, formatNumber } from '@mocha-demo/i18n'
import type { Contribution, ContributionGoal, Profile } from '@mocha-demo/api-types'
import { ActivityTimeline } from './activity-timeline'
import { ProfileSummary } from './profile-summary'
import { useProfile } from '@mocha-demo/api-client'
import { useT, fixedT } from '@mocha-demo/i18n'

const t = fixedT('profile')

function contributionTooltip(date: string, day?: Contribution) {
  return t('view.tooltip', {
    amount: day ? t('view.tooltipGoals', { count: day.count }) : t('view.tooltipNone'),
    date: formatDay(date),
    bonus: day?.bonus ? t('view.tooltipBonus', { count: day.bonus }) : '',
  })
}

interface SelectedCell {
  date: string
  left: number
  top: number
  width: number
  height: number
}

/** Joins a day's goal references with the profile's goal list. */
function dayGoals(profile: Profile, day?: Contribution): ContributionGoal[] {
  return (day?.goals ?? []).map(({ goal, amount, note }) => ({
    ...profile.contributionGoals[goal],
    amount: amount ?? null,
    note: note ?? '',
  }))
}

function DayBreakdownPopover({
  selected,
  day,
  goals,
  onClose,
}: {
  selected: SelectedCell | null
  day?: Contribution
  goals: ContributionGoal[]
  onClose: () => void
}) {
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
                        {t('view.points', { count: 10 })}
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
                    {t('view.points', { count: day.count * 10 })}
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

function YearPicker({
  years,
  year,
  onChange,
}: {
  years: number[]
  year?: number
  onChange: (year?: number) => void
}) {
  const t = useT('profile')
  return (
    <nav
      aria-label={t('view.graphPeriod')}
      className="flex flex-wrap gap-1 lg:w-24 lg:flex-col"
    >
      <Button
        size="sm"
        variant={year === undefined ? 'primary' : 'text'}
        aria-pressed={year === undefined}
        onClick={() => onChange(undefined)}
      >
        {t('view.last12Months')}
      </Button>
      {years.map((value) => (
        <Button
          key={value}
          size="sm"
          variant={year === value ? 'primary' : 'text'}
          aria-pressed={year === value}
          onClick={() => onChange(value)}
        >
          {value}
        </Button>
      ))}
    </nav>
  )
}

function graphTitle({ contributions, year }: Profile) {
  const total = contributions.reduce((sum, { count }) => sum + count, 0)
  return year
    ? t('view.graphTitleYear', { count: total, year })
    : t('view.graphTitle12', { count: total })
}

interface ProfileViewProps {
  publicId: string
  /** Renders between the graph and the summary, with the loaded profile. */
  renderTop?: (profile: Profile) => ReactNode
  /** Renders below the graph, with the loaded profile. */
  renderGoals?: (profile: Profile) => ReactNode
}

export function ProfileView({ publicId, renderTop, renderGoals }: ProfileViewProps) {
  const t = useT('profile')
  const [year, setYear] = useState<number>()
  const [selectedCell, setSelectedCell] = useState<SelectedCell | null>(null)
  const graphWrapperRef = useRef<HTMLDivElement>(null)
  const {
    data: profile,
    isPending,
    error,
    refetch,
    isRefetching,
  } = useProfile(publicId, year)

  if (isPending) return <Skeleton variant="page" />

  if (error || !profile) {
    return (
      <ErrorState
        title={t('view.loadError')}
        onRetry={refetch}
        retrying={isRefetching}
      />
    )
  }

  const handleGraphClick = (event: MouseEvent<HTMLDivElement>) => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>('[data-date]')
    const wrapper = graphWrapperRef.current

    if (!cell || !wrapper) return

    const date = cell.dataset.date!
    if (selectedCell?.date === date) {
      setSelectedCell(null)
      return
    }

    const cellBox = cell.getBoundingClientRect()
    const wrapperBox = wrapper.getBoundingClientRect()

    setSelectedCell({
      date,
      left: cellBox.left - wrapperBox.left,
      top: cellBox.top - wrapperBox.top,
      width: cellBox.width,
      height: cellBox.height,
    })
  }

  const selectedDay = selectedCell
    ? profile.contributions.find(({ date }) => date === selectedCell.date)
    : undefined

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <ProfileSummary profile={profile} />
      <div className="flex min-w-0 flex-col gap-6">
        {renderTop?.(profile)}
        <section className="flex flex-col gap-4 rounded-2xl border border-outline-1 bg-surface-1 p-4 sm:p-5 shadow-xs lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <Typography as="h2" variant="h3">
                {graphTitle(profile)}
              </Typography>
              <Typography as="span" variant="caption" color="secondary">
                {t('view.clickDay')}
              </Typography>
            </div>
            <div
              ref={graphWrapperRef}
              className="relative [&_span[data-date]]:cursor-pointer"
              onClick={handleGraphClick}
            >
              <ContributionGraph
                range={profile.range}
                days={profile.contributions}
                locale={currentLanguage()}
                weekdayLabels={t('view.graphWeekdays', { returnObjects: true })}
                lessLabel={t('view.less')}
                moreLabel={t('view.more')}
                aria-label={t('view.graphAria', {
                  from: formatDay(profile.range.from),
                  to: formatDay(profile.range.to),
                })}
                formatTooltip={contributionTooltip}
              />
              <DayBreakdownPopover
                selected={selectedCell}
                day={selectedDay}
                goals={dayGoals(profile, selectedDay)}
                onClose={() => setSelectedCell(null)}
              />
            </div>
          </div>
          <YearPicker
            years={profile.years}
            year={year}
            onChange={(nextYear) => {
              setSelectedCell(null)
              setYear(nextYear)
            }}
          />
        </section>
        {renderGoals?.(profile)}
        <section className="rounded-2xl border border-outline-1 bg-surface-1 p-4 sm:p-5 shadow-xs">
          <Typography as="h2" variant="h3" className="mb-4">
            {t('view.recentActivity')}
          </Typography>
          <ActivityTimeline key={profile.year ?? 'recent'} activity={profile.activity} />
        </section>
      </div>
    </div>
  )
}
