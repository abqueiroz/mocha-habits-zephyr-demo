import { useState, type ReactNode } from 'react'
import {
  Button,
  Chip,
  ProgressBar,
  Skeleton,
  Typography,
} from '@mocha/design-system'
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Flame,
  HelpCircle,
  Shield,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import {
  type ApiError,
  useBuyStreakShield,
  useHomeProfile,
  useSessionUser,
  useUseStreakShield,
} from '@mocha-demo/api-client'
import { errorMessage, formatDay, formatNumber, useT } from '@mocha-demo/messages'
import { openOnboardingTour } from '@mocha-demo/state'
import { CopyId, ErrorState, PageHeader, StatCard, StatHint } from '@mocha-demo/ui'
import { TodayPanel } from './today-panel'

/*
 * From Mocha Habits (frontend/src/features/profile/home-page.tsx), without
 * the Reminders and Active challenges sections: those pages are not part of
 * this demo.
 */

interface CollapsibleSectionProps {
  icon: LucideIcon
  tone?: 'primary' | 'warning' | 'info'
  title: string
  subtitle: string
  badge?: ReactNode
  defaultOpen?: boolean
  headerLink?: { to: string; label: string }
  children: ReactNode
}

function CollapsibleSection({
  icon: Icon,
  tone = 'primary',
  title,
  subtitle,
  badge,
  defaultOpen = false,
  headerLink,
  children,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen)
  const t = useT('home')

  const toneClass =
    tone === 'warning'
      ? 'bg-warning-subtle/60 text-warning-bold ring-1 ring-warning-bold/20'
      : tone === 'info'
        ? 'bg-info-subtle/60 text-info-bold ring-1 ring-info-bold/20'
        : 'bg-primary-subtle/35 text-primary-main ring-1 ring-primary-main/20'

  return (
    <section className="flex flex-col rounded-2xl border border-outline-1 bg-surface-1 shadow-xs">
      <div className="flex items-center justify-between gap-2 p-4 sm:px-5">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 text-left"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`flex size-8 shrink-0 items-center justify-center rounded-xl ${toneClass}`}
              aria-hidden
            >
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Typography as="h2" variant="body-2" weight="semibold">
                  {title}
                </Typography>
                {badge}
              </div>
              <Typography
                as="p"
                variant="caption"
                color="secondary"
                className="truncate"
              >
                {subtitle}
              </Typography>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 text-xs text-content-secondary">
            <span className="hidden sm:inline">
              {open ? t('page.collapse') : t('page.expand')}
            </span>
            <ChevronDown
              className={`size-4 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                open ? 'rotate-180' : ''
              }`}
              aria-hidden
            />
          </span>
        </button>

        {headerLink && (
          <Link
            to={headerLink.to}
            className="ml-2 inline-flex shrink-0 items-center gap-1 border-l border-outline-1 pl-3 text-xs font-medium text-primary-main hover:underline"
          >
            {headerLink.label}
            <ArrowRight className="size-3" aria-hidden />
          </Link>
        )}
      </div>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-outline-1/80 px-4 py-3.5 sm:px-5 sm:py-4">
            {children}
          </div>
        </div>
      </div>
    </section>
  )
}

export function HomePage() {
  const t = useT('home')
  const user = useSessionUser()
  const {
    data: profile,
    isPending,
    error,
    refetch,
    isRefetching,
  } = useHomeProfile(user.publicId)
  const buyShield = useBuyStreakShield()
  const useShield = useUseStreakShield()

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

  const activeGoals = profile.goals.filter((goal) => goal.canCheckIn)
  const doneGoalsCount = activeGoals.filter((goal) => goal.doneToday).length
  const pendingGoalsCount = activeGoals.length - doneGoalsCount
  const dayComplete = pendingGoalsCount === 0 && activeGoals.length > 0
  const dayCompletionPct =
    activeGoals.length > 0
      ? Math.round((doneGoalsCount / activeGoals.length) * 100)
      : 0

  const objectiveGoalsToday = activeGoals.filter(
    (goal) => goal.objective !== null,
  )
  const objectiveDoneToday = objectiveGoalsToday.filter(
    (goal) => goal.doneToday,
  ).length

  const streakShields = profile.streakShields
  const isTodayFrozen = Boolean(
    streakShields?.frozenDates.includes(profile.today.date),
  )
  const canBuyShield = Boolean(
    streakShields &&
      streakShields.available < streakShields.max &&
      streakShields.availablePoints >= streakShields.cost,
  )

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
      <section
        aria-label={t('page.kpis')}
        className="stagger-children grid grid-cols-2 gap-3 sm:grid-cols-3 max-sm:[&>*:last-child:nth-child(odd)]:col-span-2"
      >
        <StatCard
          label={t('page.goalsToday')}
          icon={CheckCircle2}
          tone="success"
          value={`${doneGoalsCount}/${activeGoals.length}`}
          trailing={
            <Chip
              size="sm"
              variant="subtle"
              color={dayComplete ? 'success' : 'default'}
              label={
                dayComplete
                  ? t('page.dayComplete')
                  : t('page.pending', { count: pendingGoalsCount })
              }
            />
          }
          footer={
            <ProgressBar
              size="sm"
              value={dayCompletionPct}
              max={100}
              aria-label={t('page.dayProgress')}
            />
          }
        />
        <StatCard
          label={t('page.pointsToday')}
          icon={Sparkles}
          tone="warning"
          value={`+${formatNumber(profile.today.points)}`}
          trailing={
            <Chip
              size="sm"
              variant="subtle"
              color={profile.today.bonus > 0 ? 'warning' : 'default'}
              label={
                profile.today.bonus > 0
                  ? t('page.bonus', { count: profile.today.bonus })
                  : t('page.total', { count: profile.stats.points })
              }
            />
          }
          footer={
            <StatHint>
              {t('page.checkIns', { count: profile.today.checkIns })}
            </StatHint>
          }
        />
        <StatCard
          label={t('page.streak')}
          icon={Flame}
          tone="warning"
          value={t('page.days', { count: profile.stats.currentStreak })}
          trailing={
            <Chip
              size="sm"
              variant="subtle"
              color={
                isTodayFrozen
                  ? 'info'
                  : profile.today.checkIns > 0
                    ? 'success'
                    : 'warning'
              }
              label={
                isTodayFrozen
                  ? t('page.protectedToday')
                  : profile.today.checkIns > 0
                    ? t('page.keptToday')
                    : t('page.checkInOnce')
              }
            />
          }
          footer={
            <StatHint>
              {objectiveGoalsToday.length > 0
                ? t('page.recordWithObjectives', {
                    days: t('page.days', { count: profile.stats.longestStreak }),
                    done: objectiveDoneToday,
                    count: objectiveGoalsToday.length,
                  })
                : t('page.record', { days: t('page.days', { count: profile.stats.longestStreak }) })}
            </StatHint>
          }
        />
      </section>

      {/* 2. Main Focus: Today's Checklist */}
      <TodayPanel profile={profile} />

      {/* 3. Collapsible Streak Shields & Quick Profile Strip */}
      {streakShields && (
        <CollapsibleSection
          icon={Shield}
          tone="info"
          title={t('page.shieldsTitle')}
          subtitle={t('page.shieldsSubtitle', {
            available: streakShields.available,
            max: streakShields.max,
            points: streakShields.availablePoints,
          })}
          badge={
            isTodayFrozen ? (
              <Chip
                size="sm"
                variant="subtle"
                color="info"
                label={t('page.protectedTodayChip')}
                icon={<ShieldCheck className="size-3" aria-hidden />}
              />
            ) : (
              <Chip
                size="sm"
                variant="subtle"
                color="default"
                label={t('page.shieldsCount', {
                  available: streakShields.available,
                  max: streakShields.max,
                })}
              />
            )
          }
          defaultOpen={false}
          headerLink={{ to: '/performance', label: t('page.performance') }}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <Typography as="span" variant="body-2" weight="medium">
                  {t('page.autoProtection')}
                </Typography>
                <div
                  className="flex items-center gap-1"
                  aria-label={t('page.shieldsAria', {
                    available: streakShields.available,
                    max: streakShields.max,
                  })}
                >
                  {Array.from({ length: streakShields.max }).map((_, idx) => {
                    const active = idx < streakShields.available
                    return (
                      <span
                        key={idx}
                        className={`flex size-5 items-center justify-center rounded-md border ${
                          active
                            ? 'border-info-bold/40 bg-info-subtle text-info-bold'
                            : 'border-outline-1 bg-surface-2 text-content-secondary/50'
                        }`}
                      >
                        <Shield className="size-3" aria-hidden />
                      </span>
                    )
                  })}
                </div>
              </div>
              <Typography as="p" variant="caption" color="secondary">
                {t('page.shieldsHint')}{' '}
                <strong className="text-content-primary">
                  {t('page.shieldsPoints', { count: streakShields.availablePoints })}
                </strong>{' '}
                {t('page.shieldsTotal', { count: profile.stats.points })}
              </Typography>
              <div className="mt-1 flex items-center gap-2">
                <CopyId value={profile.user.publicId} />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {streakShields.available < streakShields.max && (
                <Button
                  size="sm"
                  variant="outlined-secondary"
                  disabled={!canBuyShield}
                  loading={buyShield.isPending}
                  onClick={() => buyShield.mutate()}
                >
                  {t('page.buyShield', { cost: streakShields.cost })}
                </Button>
              )}
              {streakShields.available > 0 &&
                profile.today.checkIns === 0 &&
                !isTodayFrozen && (
                  <Button
                    size="sm"
                    variant="text"
                    loading={useShield.isPending}
                    leftIcon={<ShieldCheck className="size-3.5" aria-hidden />}
                    onClick={() => useShield.mutate(profile.today.date)}
                  >
                    {t('page.restToday')}
                  </Button>
                )}
            </div>
          </div>

          {(buyShield.error || useShield.error) && (
            <Typography as="p" variant="caption" color="error" className="mt-2">
              {errorMessage(
                (buyShield.error || useShield.error) as ApiError | Error,
              )}
            </Typography>
          )}
        </CollapsibleSection>
      )}
    </div>
  )
}
