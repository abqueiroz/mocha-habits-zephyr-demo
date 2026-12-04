// From Mocha Habits (frontend/src/features/profile/profile-view.tsx), without
// the "person not found" state: this demo only shows its own profile.
import { useState, type ReactNode } from 'react'
import { ContributionGraph, Skeleton, Typography } from '@mocha/design-system'
import { ErrorState } from '@mocha-demo/ui'
import { LOCALE, formatDay, useT } from '@mocha-demo/messages'
import type { Profile } from '@mocha-demo/api-types'
import { useProfile } from '@mocha-demo/api-client'
import { ActivityTimeline } from '../ActivityTimeline'
import { ProfileSummary } from '../ProfileSummary'
import { DayBreakdownPopover } from './components/DayBreakdownPopover'
import { YearPicker } from './components/YearPicker'
import { useGraphSelection } from './hooks/useGraphSelection'
import { contributionTooltip, dayGoals, graphTitle } from './utils/contributions'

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
  const { selectedCell, graphWrapperRef, handleGraphClick, clearSelection } = useGraphSelection()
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
                locale={LOCALE}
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
                onClose={clearSelection}
              />
            </div>
          </div>
          <YearPicker
            years={profile.years}
            year={year}
            onChange={(nextYear) => {
              clearSelection()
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
