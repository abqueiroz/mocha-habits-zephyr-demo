// From Mocha Habits (frontend/src/features/goals/goals-page.tsx), without
// challenges: no origin filter, no "From challenges" card, no challenge links.
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  Button,
  Chip,
  Datagrid,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  FilterBar,
  FilterItem,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ProgressBar,
  Search,
  SegmentButton,
  Tooltip,
  Typography,
  type DatagridColumnDef,
} from '@mocha/design-system'
import {
  Archive,
  ArchiveRestore,
  Check,
  CheckCircle2,
  Clock,
  Globe,
  History,
  Lock,
  MessageSquareText,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Target,
  TrendingUp,
} from 'lucide-react'
import { FilterOptions } from '@mocha-demo/ui'
import { DATAGRID_CLASS, FILTER_BAR_CLASS } from '@mocha-demo/ui'
import { PageHeader } from '@mocha-demo/ui'
import { StatCard, StatHint } from '@mocha-demo/ui'
import { ErrorState, PageState } from '@mocha-demo/ui'
import {
  formatDay,
  formatNumber,
  frequencyLabel,
  periodPluralLabel,
  shiftDate,
  toIsoDate,
} from '@mocha-demo/messages'
import type { Goal, Period, Visibility } from '@mocha-demo/api-types'
import { GoalDialog } from './goal-dialog'
import { GoalProgressDialog } from './goal-progress-dialog'
import {
  useArchiveGoal,
  useGoals,
  toggleTodayCheckIn,
  usePendingCheckIns,
  useToggleCheckIn,
  useUnarchiveGoal,
} from './goals-api'
import { useT } from '@mocha-demo/messages'

type PeriodFilter = Period | 'all'
type StatusFilter = 'all' | 'done_today' | 'pending'
type TypeFilter = 'all' | 'objective' | 'regular'
type VisibilityFilter = 'all' | Visibility

const PERIODS: Period[] = ['daily', 'weekly', 'monthly']

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 tabular-nums">
      <Typography as="span" variant="caption" color="secondary">
        {label}
      </Typography>
      <Typography as="span" variant="caption" weight="medium">
        {value}
      </Typography>
    </div>
  )
}

function GoalStatusChip({ goal }: { goal: Goal }) {
  const t = useT('goals')
  if (goal.archivedAt) {
    return (
      <Chip size="sm" variant="subtle" color="default" label={t('page.chip.archived')} />
    )
  }
  if (!goal.canCheckIn) {
    return (
      <Chip size="sm" variant="subtle" color="default" label={t('page.chip.outOfRange')} />
    )
  }
  if (goal.objective && goal.objective.remaining === 0) {
    return (
      <Chip size="sm" variant="subtle" color="success" label={t('page.chip.completed')} />
    )
  }
  if (goal.doneToday) {
    return (
      <Chip size="sm" variant="subtle" color="success" label={t('page.chip.done')} />
    )
  }
  if (goal.objective && goal.objective.todayDone > 0) {
    return (
      <Chip size="sm" variant="subtle" color="warning" label={t('page.chip.advancing')} />
    )
  }
  if (goal.progress.completed) {
    return (
      <Chip size="sm" variant="subtle" color="success" label={t('page.chip.periodOk')} />
    )
  }
  return <Chip size="sm" variant="subtle" color="warning" label={t('page.chip.pending')} />
}

function GoalIdentityCell({ goal }: { goal: Goal }) {
  const t = useT(['goals', 'common'])
  const { count, target } = goal.progress
  const { objective } = goal
  const unit = objective?.unit ? ` ${objective.unit}` : ''
  const VisibilityIcon = goal.visibility === 'public' ? Globe : Lock
  const visibilityText = goal.visibility === 'public' ? t('row.public') : t('row.private')

  return (
    <div className="flex min-w-0 items-center gap-3 py-0.5">
      <div
        className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${objective
            ? 'bg-primary-subtle/25 text-primary-main'
            : 'bg-surface-3 text-content-secondary'
          }`}
      >
        {objective ? (
          <Target className="size-4" aria-hidden />
        ) : (
          <CheckCircle2 className="size-4" aria-hidden />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="min-w-0 cursor-pointer truncate text-left text-sm font-medium text-content-primary hover:text-primary-main hover:underline"
              >
                {goal.title}
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              sideOffset={8}
              className="w-84 flex-col items-stretch gap-3.5 rounded-2xl border border-outline-1 p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <Typography as="p" variant="body-2" weight="semibold">
                    {goal.title}
                  </Typography>
                  <GoalStatusChip goal={goal} />
                </div>
                {goal.description && (
                  <Typography
                    as="p"
                    variant="caption"
                    color="secondary"
                    className="mt-1"
                  >
                    {goal.description}
                  </Typography>
                )}
              </div>

              {objective && (
                <div className="flex flex-col gap-2.5 rounded-xl bg-surface-2 p-3">
                  <ProgressBar
                    size="sm"
                    showValue
                    label={t('row.totalObjective')}
                    value={Math.min(objective.completed, objective.total)}
                    max={objective.total}
                    aria-label={t('row.totalProgressOf', { title: goal.title })}
                  />
                  <div className="flex flex-col gap-1 pt-0.5">
                    <DetailRow
                      label={t('row.accumulated')}
                      value={`${formatNumber(objective.completed)} / ${formatNumber(objective.total)}${unit}`}
                    />
                    <DetailRow
                      label={t('row.remaining')}
                      value={`${formatNumber(objective.remaining)}${unit}`}
                    />
                    <DetailRow
                      label={t('row.todayGoal')}
                      value={`${formatNumber(objective.todayDone)} / ${formatNumber(objective.todayTarget)}${unit}`}
                    />
                    <DetailRow
                      label={t('row.initialPace')}
                      value={t('row.perCheckIn', { amount: `${formatNumber(objective.pace)}${unit}` })}
                    />
                    <DetailRow
                      label={t('row.recalibratedPace')}
                      value={
                        objective.remaining === 0
                          ? t('row.completed')
                          : t('row.perCheckIn', {
                              amount: `${formatNumber(objective.currentPace)}${unit}`,
                            })
                      }
                    />
                    <DetailRow
                      label={t('row.checkInsLeft')}
                      value={formatNumber(objective.remainingCheckIns)}
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1 rounded-xl border border-outline-1 px-3 py-2.5">
                <DetailRow
                  label={t('common:period.periodicity')}
                  value={frequencyLabel(goal.period, goal.target)}
                />
                <DetailRow
                  label={t('row.currentPeriod')}
                  value={t('row.checkInsCount', { count, target })}
                />
                <DetailRow label={t('row.start')} value={formatDay(goal.startDate)} />
                {goal.endDate && (
                  <DetailRow
                    label={t('row.endDate')}
                    value={formatDay(goal.endDate)}
                  />
                )}
              </div>
              {goal.todayNote && (
                <div className="rounded-xl bg-surface-2 px-3 py-2 text-xs text-content-secondary">
                  <span className="font-medium text-content-primary">
                    {t('page.todayNote')}{' '}
                  </span>
                  {goal.todayNote}
                </div>
              )}
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex min-w-0 items-center gap-1.5 text-xs text-content-secondary">
          <span className="truncate">
            {objective ? t('page.objectiveGoal') : t('page.personalGoal')}
          </span>
          <span className="shrink-0" aria-hidden>
            ·
          </span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <VisibilityIcon className="size-3" aria-hidden />
            {visibilityText}
          </span>
          {goal.todayNote && (
            <>
              <span className="shrink-0" aria-hidden>
                ·
              </span>
              <span className="inline-flex min-w-0 items-center gap-1 truncate text-primary-main">
                <MessageSquareText className="size-3 shrink-0" aria-hidden />
                <span className="truncate">{goal.todayNote}</span>
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export function GoalsPage() {
  const t = useT(['goals', 'common'])
  const {
    data: allGoals,
    isPending,
    isError,
    refetch,
    isRefetching,
  } = useGoals({ includeArchived: true })
  const toggleCheckIn = useToggleCheckIn()
  const pendingCheckIns = usePendingCheckIns()
  const archiveGoal = useArchiveGoal()
  const unarchiveGoal = useUnarchiveGoal()

  const [lifecycle, setLifecycle] = useState<'active' | 'archived'>('active')
  const [period, setPeriod] = useState<PeriodFilter>('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [type, setType] = useState<TypeFilter>('all')
  const [visibility, setVisibility] = useState<VisibilityFilter>('all')
  const [search, setSearch] = useState('')
  const [pageIndex, setPageIndex] = useState(0)
  const [pageSize, setPageSize] = useState(10)

  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Goal>()
  const [advancingState, setAdvancingState] = useState<{
    id: string
    date?: string
  }>()

  const activeGoalsList = useMemo(
    () => (allGoals ?? []).filter((g) => !g.archivedAt),
    [allGoals],
  )
  const archivedGoalsList = useMemo(
    () => (allGoals ?? []).filter((g) => Boolean(g.archivedAt)),
    [allGoals],
  )
  const goals =
    lifecycle === 'archived' && archivedGoalsList.length > 0
      ? archivedGoalsList
      : activeGoalsList

  // Leave the archived view once nothing is archived anymore (e.g. after
  // restoring the last goal), so the user lands back on the regular list.
  useEffect(() => {
    if (lifecycle === 'archived' && archivedGoalsList.length === 0) {
      setLifecycle('active')
      setPageIndex(0)
    }
  }, [lifecycle, archivedGoalsList.length])

  const advancing = allGoals?.find((goal) => goal.id === advancingState?.id)
  // The device's calendar day; the account timezone follows the device.
  const [yesterdayIso] = useState(() => shiftDate(toIsoDate(new Date()), -1))

  const metrics = useMemo(() => {
    const list = goals ?? []
    const checkInable = list.filter((g) => g.canCheckIn)
    const doneToday = checkInable.filter((g) => g.doneToday).length
    const pending = checkInable.filter(
      (g) => !g.doneToday && !g.progress.completed,
    ).length
    const withObjective = list.filter((g) => Boolean(g.objective)).length
    const recalibrated = list.filter(
      (g) =>
        g.objective &&
        g.objective.remaining > 0 &&
        g.objective.currentPace !== g.objective.pace,
    ).length
    const rate =
      checkInable.length > 0
        ? Math.round((doneToday / checkInable.length) * 100)
        : 0

    return {
      total: list.length,
      checkInableCount: checkInable.length,
      doneToday,
      pending,
      withObjective,
      recalibrated,
      rate,
    }
  }, [goals])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (goals ?? []).filter((goal) => {
      if (period !== 'all' && goal.period !== period) return false
      if (status === 'done_today' && !goal.doneToday) return false
      if (
        status === 'pending' &&
        (!goal.canCheckIn || goal.doneToday || goal.progress.completed)
      ) {
        return false
      }
      if (type === 'objective' && !goal.objective) return false
      if (type === 'regular' && goal.objective) return false
      if (visibility !== 'all' && goal.visibility !== visibility) return false
      if (query) {
        const haystack = [goal.title, goal.description]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
  }, [goals, period, search, status, type, visibility])

  const hasActiveFilter =
    period !== 'all' ||
    status !== 'all' ||
    type !== 'all' ||
    visibility !== 'all' ||
    Boolean(search.trim())

  const clearFilters = () => {
    setPeriod('all')
    setStatus('all')
    setType('all')
    setVisibility('all')
    setSearch('')
    setPageIndex(0)
  }

  const columns = useMemo<DatagridColumnDef<Goal>[]>(
    () => [
      {
        source: 'title',
        label: t('page.columns.goal'),
        sortable: true,
        textWrap: 'wrap',
        cellClassName: 'overflow-hidden',
        render: (goal) => <GoalIdentityCell goal={goal} />,
      },
      {
        source: 'period',
        label: t('page.columns.frequency'),
        width: 152,
        cellClassName: 'overflow-hidden',
        render: (goal) => (
          <div className="flex min-w-0 flex-col gap-0.5">
            <Typography
              as="span"
              variant="caption"
              weight="medium"
              className="truncate"
            >
              {frequencyLabel(goal.period, goal.target)}
            </Typography>
            {goal.endDate && (
              <Typography
                as="span"
                variant="caption"
                color="secondary"
                className="truncate"
              >
                {t('page.until', { date: formatDay(goal.endDate) })}
              </Typography>
            )}
          </div>
        ),
      },
      {
        source: 'progress',
        label: t('page.columns.progress'),
        width: 236,
        cellClassName: 'overflow-hidden',
        render: (goal) => {
          const { objective } = goal
          if (objective) {
            const unit = objective.unit ? ` ${objective.unit}` : ''
            const isRecalibrated =
              objective.remaining > 0 &&
              objective.currentPace !== objective.pace
            return (
              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex min-w-0 items-center gap-2">
                  <ProgressBar
                    className="min-w-14 flex-1"
                    size="sm"
                    value={Math.min(objective.completed, objective.total)}
                    max={objective.total}
                    aria-label={t('row.objectiveOf', { title: goal.title })}
                  />
                  <Typography
                    as="span"
                    variant="caption"
                    weight="medium"
                    className="shrink-0 tabular-nums"
                  >
                    {formatNumber(objective.completed)}/
                    {formatNumber(objective.total)}
                    {unit}
                  </Typography>
                </div>
                <Typography
                  as="span"
                  variant="caption"
                  color="secondary"
                  className="block truncate tabular-nums"
                >
                  {t('page.today', {
                    done: formatNumber(objective.todayDone),
                    target: `${formatNumber(objective.todayTarget)}${unit}`,
                  })}
                  {isRecalibrated &&
                    ` · ${t('page.pace', { amount: `${formatNumber(objective.currentPace)}${unit}` })}`}
                </Typography>
              </div>
            )
          }

          return (
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex min-w-0 items-center gap-2">
                <ProgressBar
                  className="min-w-14 flex-1"
                  size="sm"
                  value={Math.min(goal.progress.count, goal.progress.target)}
                  max={goal.progress.target}
                  aria-label={t('row.progressOf', { title: goal.title })}
                />
                <Typography
                  as="span"
                  variant="caption"
                  weight="medium"
                  className="shrink-0 tabular-nums"
                >
                  {goal.progress.count}/{goal.progress.target}
                </Typography>
              </div>
              <Typography
                as="span"
                variant="caption"
                color="secondary"
                className="block truncate"
              >
                {goal.period === 'daily' ? t('page.dailyCheckIn') : t('page.periodCheckIns')}
              </Typography>
            </div>
          )
        },
      },
      {
        source: 'doneToday',
        label: t('page.columns.status'),
        width: 132,
        cellClassName: 'overflow-hidden',
        render: (goal) => <GoalStatusChip goal={goal} />,
      },
      {
        source: 'id',
        label: <span className="sr-only">{t('page.columns.actions')}</span>,
        width: 56,
        align: 'right',
        cellClassName: 'overflow-hidden',
        render: (goal) => {
          const pending = pendingCheckIns.has(goal.id)
          const isArchived = Boolean(goal.archivedAt)
          const canUndo = goal.canCheckIn && !goal.objective && goal.doneToday
          const canComplete =
            goal.canCheckIn &&
            !goal.objective &&
            !goal.doneToday &&
            !goal.progress.completed
          const canAdvance = goal.canCheckIn && Boolean(goal.objective)
          const canLogYesterday =
            !isArchived && goal.canCheckInYesterday && !goal.doneToday

          let primary: ReactNode = null
          if (isArchived) {
            primary = (
              <DropdownMenuItem
                disabled={unarchiveGoal.isPending}
                onClick={() => unarchiveGoal.mutate(goal.id)}
              >
                <ArchiveRestore className="size-4" aria-hidden />
                {t('page.actions.restore')}
              </DropdownMenuItem>
            )
          } else if (canAdvance) {
            primary = (
              <DropdownMenuItem onClick={() => setAdvancingState({ id: goal.id })}>
                <TrendingUp className="size-4" aria-hidden />
                {t('page.actions.advance')}
              </DropdownMenuItem>
            )
          } else if (canComplete) {
            primary = (
              <DropdownMenuItem
                disabled={pending}
                onClick={() => toggleTodayCheckIn(goal)}
              >
                <Check className="size-4" aria-hidden />
                {t('page.actions.complete')}
              </DropdownMenuItem>
            )
          } else if (canUndo) {
            primary = (
              <DropdownMenuItem
                disabled={pending}
                onClick={() => toggleTodayCheckIn(goal)}
              >
                <RotateCcw className="size-4" aria-hidden />
                {t('page.actions.undo')}
              </DropdownMenuItem>
            )
          }

          return (
            <div className="flex items-center justify-end">
              <DropdownMenu>
                <Tooltip content={t('page.actions.more')}>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="text"
                      size="icon-sm"
                      aria-label={t('page.actions.moreFor', { title: goal.title })}
                    >
                      <MoreHorizontal aria-hidden />
                    </Button>
                  </DropdownMenuTrigger>
                </Tooltip>
                {/* The DS sets `border` with no color, so it takes the dark text color. */}
                <DropdownMenuContent align="end" className="border-outline-1">
                  {primary && (
                    <>
                      {primary}
                      <DropdownMenuSeparator />
                    </>
                  )}
                  {canLogYesterday && (
                    <>
                      <DropdownMenuItem
                        disabled={pending}
                        onClick={() => {
                          if (goal.objective) {
                            setAdvancingState({ id: goal.id, date: yesterdayIso })
                          } else {
                            toggleCheckIn.mutate({ goal, date: yesterdayIso })
                          }
                        }}
                      >
                        <History className="size-4" aria-hidden />
                        {t('page.actions.logYesterday')}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuItem onClick={() => setEditing(goal)}>
                    <Pencil className="size-4" aria-hidden />
                    {t('page.actions.edit')}
                  </DropdownMenuItem>
                  {!isArchived && (
                    <DropdownMenuItem onClick={() => archiveGoal.mutate(goal.id)}>
                      <Archive className="size-4" aria-hidden />
                      {t('page.actions.archive')}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )
        },
      },
    ],
    [
      archiveGoal,
      pendingCheckIns,
      t,
      toggleCheckIn,
      unarchiveGoal,
      yesterdayIso,
    ],
  )

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePageIndex = Math.min(pageIndex, pageCount - 1)
  const paginatedData = filtered.slice(
    safePageIndex * pageSize,
    safePageIndex * pageSize + pageSize,
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('page.title')}
        className="pb-3"
        description={t('page.description')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {archivedGoalsList.length > 0 && (
              <Button
                variant={
                  lifecycle === 'archived' ? 'primary' : 'outlined-secondary'
                }
                size="sm"
                leftIcon={<Archive className="size-4" aria-hidden />}
                onClick={() => {
                  setLifecycle((prev) =>
                    prev === 'archived' ? 'active' : 'archived',
                  )
                  setPageIndex(0)
                }}
              >
                {t('page.archivedButton', { count: archivedGoalsList.length })}
              </Button>
            )}
            <Button
              size='sm'
              leftIcon={<Plus className="size-4" aria-hidden />}
              onClick={() => setCreating(true)}
            >
              {t('page.newGoal')}
            </Button>
          </div>
        }
      />

      {goals && goals.length > 0 && (
        <section
          aria-label={t('page.metrics.label')}
          className="stagger-children grid grid-cols-2 gap-3 lg:grid-cols-3 max-lg:[&>*:last-child:nth-child(odd)]:col-span-2"
        >
          <StatCard
            label={t('page.metrics.doneToday')}
            icon={CheckCircle2}
            tone="success"
            value={formatNumber(metrics.doneToday)}
            trailing={
              <StatHint>
                {t('page.metrics.ofActive', { total: formatNumber(metrics.checkInableCount) })}
              </StatHint>
            }
            footer={
              <ProgressBar
                size="sm"
                value={metrics.rate}
                max={100}
                aria-label={t('page.metrics.doneTodayAria')}
              />
            }
            selected={status === 'done_today'}
            onClick={() => {
              setStatus((prev) => (prev === 'done_today' ? 'all' : 'done_today'))
              setPageIndex(0)
            }}
          />
          <StatCard
            label={t('page.metrics.pending')}
            icon={Clock}
            tone="warning"
            value={formatNumber(metrics.pending)}
            trailing={<StatHint>{t('page.metrics.doneTodayRate', { rate: metrics.rate })}</StatHint>}
            selected={status === 'pending'}
            onClick={() => {
              setStatus((prev) => (prev === 'pending' ? 'all' : 'pending'))
              setPageIndex(0)
            }}
          />
          <StatCard
            label={t('page.metrics.withObjective')}
            icon={Target}
            tone="primary"
            value={formatNumber(metrics.withObjective)}
            trailing={
              <StatHint>
                {metrics.recalibrated > 0
                  ? t('page.metrics.recalibrated', { count: metrics.recalibrated })
                  : t('page.metrics.onPace')}
              </StatHint>
            }
            selected={type === 'objective'}
            onClick={() => {
              setType((prev) => (prev === 'objective' ? 'all' : 'objective'))
              setPageIndex(0)
            }}
          />
        </section>
      )}

      {(isPending || (goals && goals.length > 0)) && (
        <div className="flex flex-col gap-3">
          <SegmentButton
            fullWidth
            options={[
              { value: 'all', label: t('page.all') },
              ...PERIODS.map((value) => ({ value, label: periodPluralLabel(value) })),
            ]}
            value={period}
            onChange={(value) => {
              setPeriod(value as PeriodFilter)
              setPageIndex(0)
            }}
          />

          <FilterBar
            className={FILTER_BAR_CLASS}
            end={
              <Search
                placeholder={t('page.search')}
                value={search}
                className="w-full sm:w-72"
                onChange={(event) => {
                  setSearch(event.target.value)
                  setPageIndex(0)
                }}
                onClear={() => {
                  setSearch('')
                  setPageIndex(0)
                }}
              />
            }
          >
            <FilterItem
              variant="popover"
              label={
                status === 'done_today'
                  ? t('page.filters.statusDone')
                  : status === 'pending'
                    ? t('page.filters.statusPending')
                    : t('page.filters.status')
              }
              selected={status !== 'all'}
              onRemove={() => {
                setStatus('all')
                setPageIndex(0)
              }}
            >
              {({ onClose }) => (
                <FilterOptions
                  options={[
                    { value: 'done_today', label: t('page.filters.doneToday') },
                    { value: 'pending', label: t('page.filters.pending') },
                  ]}
                  value={status}
                  onSelect={(value) => {
                    setStatus(value as StatusFilter)
                    setPageIndex(0)
                  }}
                  onClose={onClose}
                />
              )}
            </FilterItem>

            <FilterItem
              variant="popover"
              label={
                type === 'objective'
                  ? t('page.filters.typeObjective')
                  : type === 'regular'
                    ? t('page.filters.typeRegular')
                    : t('page.filters.type')
              }
              selected={type !== 'all'}
              onRemove={() => {
                setType('all')
                setPageIndex(0)
              }}
            >
              {({ onClose }) => (
                <FilterOptions
                  options={[
                    { value: 'objective', label: t('page.filters.objective') },
                    { value: 'regular', label: t('page.filters.regular') },
                  ]}
                  value={type}
                  onSelect={(value) => {
                    setType(value as TypeFilter)
                    setPageIndex(0)
                  }}
                  onClose={onClose}
                />
              )}
            </FilterItem>

            <FilterItem
              variant="popover"
              label={
                visibility === 'public'
                  ? t('page.filters.visibilityPublic')
                  : visibility === 'private'
                    ? t('page.filters.visibilityPrivate')
                    : t('page.filters.visibility')
              }
              selected={visibility !== 'all'}
              onRemove={() => {
                setVisibility('all')
                setPageIndex(0)
              }}
            >
              {({ onClose }) => (
                <FilterOptions
                  options={[
                    { value: 'public', label: t('page.filters.public') },
                    { value: 'private', label: t('page.filters.private') },
                  ]}
                  value={visibility}
                  onSelect={(value) => {
                    setVisibility(value as VisibilityFilter)
                    setPageIndex(0)
                  }}
                  onClose={onClose}
                />
              )}
            </FilterItem>

            {hasActiveFilter && (
              <Button variant="text" size="sm" onClick={clearFilters}>
                {t('common:actions.clearFilters')}
              </Button>
            )}
          </FilterBar>
        </div>
      )}

      {isError && (
        <ErrorState
          title={t('page.loadError')}
          onRetry={refetch}
          retrying={isRefetching}
        />
      )}

      {!isError && !isPending && goals?.length === 0 && (
        <PageState
          state="general-empty"
          title={t('page.empty.title')}
          description={t('page.empty.description')}
          actions={
            <Button
              leftIcon={<Plus className="size-4" aria-hidden />}
              onClick={() => setCreating(true)}
            >
              {t('page.newGoal')}
            </Button>
          }
        />
      )}

      {!isError &&
        !isPending &&
        Boolean(goals?.length) &&
        filtered.length === 0 && (
          <PageState
            state="no-search-results"
            title={t('page.emptyFiltered.title')}
            description={t('page.emptyFiltered.description')}
            actions={
              <Button variant="outlined-secondary" onClick={clearFilters}>
                {t('common:actions.clearFilters')}
              </Button>
            }
          />
        )}

      {!isError && (isPending || filtered.length > 0) && (
        <Datagrid
          className={DATAGRID_CLASS}
          tableClassName="min-w-[1040px]"
          data={paginatedData}
          columns={columns}
          loading={isPending}
          getRowId={(goal) => goal.id}
          pagination={filtered.length > 10}
          pageIndex={safePageIndex}
          pageSize={pageSize}
          pageCount={pageCount}
          totalCount={filtered.length}
          pageSizeOptions={[10, 20, 50]}
          onPaginationChange={(updater) => {
            const current = { pageIndex: safePageIndex, pageSize }
            const next =
              typeof updater === 'function' ? updater(current) : updater
            setPageIndex(next.pageIndex)
            setPageSize(next.pageSize)
          }}
        />
      )}

      <GoalDialog open={creating} onOpenChange={setCreating} />
      <GoalDialog
        open={Boolean(editing)}
        goal={editing}
        onOpenChange={(open) => !open && setEditing(undefined)}
      />
      <GoalProgressDialog
        open={Boolean(advancing)}
        goal={advancing}
        date={advancingState?.date}
        onOpenChange={(open) => !open && setAdvancingState(undefined)}
      />
    </div>
  )
}
