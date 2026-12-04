/*
 * From Mocha Habits (frontend/src/features/profile/home-page.tsx), without
 * the Reminders and Active challenges sections: those pages are not part of
 * this demo.
 */
import { Button, Skeleton } from '@mocha/design-system'
import { HelpCircle } from 'lucide-react'
import { useHomeProfile, useSessionUser } from '@mocha-demo/api-client'
import { formatDay, useT } from '@mocha-demo/messages'
import { openOnboardingTour } from '@mocha-demo/state'
import { ErrorState, PageHeader } from '@mocha-demo/ui'
import { HomeKpis } from './components/HomeKpis'
import { StreakShieldsSection } from './components/StreakShieldsSection'
import { TodayPanel } from './components/TodayPanel'

export default function HomePage() {
  const t = useT('home')
  const user = useSessionUser()
  const {
    data: profile,
    isPending,
    error,
    refetch,
    isRefetching,
  } = useHomeProfile(user.publicId)

  if (isPending) return <Skeleton variant="page" />

  if (error || !profile) {
    return (
      <ErrorState
        title={t('page.loadError')}
        onRetry={refetch}
        retrying={isRefetching}
      />
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t('page.title', { date: formatDay(profile.today.date) })}
        className="pb-2"
        description={t('page.greeting', { name: user.name })}
        actions={
          <Button
            size="sm"
            variant="outlined-secondary"
            leftIcon={<HelpCircle className="size-4" aria-hidden />}
            onClick={openOnboardingTour}
          >
            {t('page.howItWorks')}
          </Button>
        }
      />

      {/* 1. Compact Daily KPIs */}
      <HomeKpis profile={profile} />

      {/* 2. Main Focus: Today's Checklist */}
      <TodayPanel profile={profile} />

      {/* 3. Collapsible Streak Shields & Quick Profile Strip */}
      {profile.streakShields && (
        <StreakShieldsSection profile={profile} shields={profile.streakShields} />
      )}
    </div>
  )
}
