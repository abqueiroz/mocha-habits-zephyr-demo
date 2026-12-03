import '../../styles.css'
import { Button, Skeleton } from '@mocha/design-system'
import { useMe } from '@mocha-demo/api-client'
import { errorMessage, formatDate } from '@mocha-demo/i18n'
import { ErrorState, PageHeader, PageState } from '@mocha-demo/ui'
import { Plus } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useHome } from '../../hooks/queries'
import { useCheckIn } from '../../hooks/use-check-in'
import { goalsText } from '../../i18n'
import { HomeStats } from './components/home-stats'
import { TodayList } from './components/today-list'

function greetingKey(hour = new Date().getHours()) {
  if (hour < 12) return 'home.greeting.morning' as const
  if (hour < 18) return 'home.greeting.afternoon' as const
  return 'home.greeting.evening' as const
}

/** Exposed as `goals/HomePage`: today's goals, one tap each, and the day's score. */
export default function HomePage() {
  const t = goalsText.useT()
  const navigate = useNavigate()
  const home = useHome()
  const me = useMe()
  const checkIn = useCheckIn()

  if (home.isPending) return <Skeleton variant="page" />
  if (home.isError) {
    return <ErrorState title={errorMessage(home.error)} onRetry={() => home.refetch()} retrying={home.isFetching} />
  }

  const { goals, today } = home.data
  const doneCount = goals.filter(checkIn.isDone).length
  const firstName = me.data?.name.split(' ')[0] ?? ''

  return (
    <div className="gl:flex gl:flex-col gl:gap-5">
      <PageHeader
        title={t(greetingKey(), { name: firstName })}
        description={formatDate(today.date, { weekday: 'long', day: 'numeric', month: 'long' })}
      />
      {goals.length === 0 ? (
        <PageState
          state="general-empty"
          title={t('home.empty.title')}
          description={t('home.empty.description')}
          actions={
            <Button leftIcon={<Plus className="gl:size-4" aria-hidden />} onClick={() => void navigate('/goals')}>
              {t('home.empty.action')}
            </Button>
          }
        />
      ) : (
        <>
          <HomeStats home={home.data} checkInsToday={today.checkIns + checkIn.pendingDelta} doneCount={doneCount} />
          <TodayList goals={goals} isDone={checkIn.isDone} onToggle={checkIn.toggle} />
        </>
      )}
    </div>
  )
}
