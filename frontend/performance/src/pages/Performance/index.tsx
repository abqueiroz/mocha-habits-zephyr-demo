import { useT } from '@mocha-demo/messages'
import { PageHeader } from '@mocha-demo/ui'
import { useSessionUser } from '@mocha-demo/api-client'
import { ObjectivePerformanceSection } from './components/ObjectivePerformanceSection'
import { PerformanceSummaryKpis } from './components/PerformanceSummaryKpis'
import { ProfileView } from './components/ProfileView'
import { StreakRecordsSection } from './components/StreakRecordsSection'
import { TimelineEvolutionChart } from './components/TimelineEvolutionChart'
import { WeekdayConsistencyChart } from './components/WeekdayConsistencyChart'

export default function PerformancePage() {
  const { publicId } = useSessionUser()
  const t = useT('profile')

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('performance.title')}
        className="pb-3"
        description={t('performance.description')}
      />
      <ProfileView
        publicId={publicId}
        renderTop={(profile) => <PerformanceSummaryKpis profile={profile} />}
        renderGoals={(profile) => (
          <div className="flex flex-col gap-6">
            <TimelineEvolutionChart profile={profile} />
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <StreakRecordsSection profile={profile} />
              <WeekdayConsistencyChart profile={profile} />
            </div>
            <ObjectivePerformanceSection goals={profile.goals} />
          </div>
        )}
      />
    </div>
  )
}
