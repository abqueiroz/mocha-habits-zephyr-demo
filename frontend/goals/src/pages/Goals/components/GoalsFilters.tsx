import { Button, FilterBar, FilterItem, Search, SegmentButton } from '@mocha/design-system'
import { FILTER_BAR_CLASS, FilterOptions } from '@mocha-demo/ui'
import { periodPluralLabel, useT } from '@mocha-demo/messages'
import { PERIODS } from '../constants'
import type { useGoalsFilters } from '../hooks/useGoalsFilters'
import type { PeriodFilter, StatusFilter, TypeFilter, VisibilityFilter } from '../types'

type GoalsFiltersProps = Pick<
  ReturnType<typeof useGoalsFilters>,
  | 'period'
  | 'status'
  | 'type'
  | 'visibility'
  | 'search'
  | 'setPeriod'
  | 'setStatus'
  | 'setType'
  | 'setVisibility'
  | 'setSearch'
  | 'hasActiveFilter'
  | 'clearFilters'
>

/** The period tabs, the status/type/visibility filters and the search. */
export function GoalsFilters({
  period,
  status,
  type,
  visibility,
  search,
  setPeriod,
  setStatus,
  setType,
  setVisibility,
  setSearch,
  hasActiveFilter,
  clearFilters,
}: GoalsFiltersProps) {
  const t = useT(['goals', 'common'])

  return (
    <div className="flex flex-col gap-3">
      <SegmentButton
        fullWidth
        options={[
          { value: 'all', label: t('page.all') },
          ...PERIODS.map((value) => ({ value, label: periodPluralLabel(value) })),
        ]}
        value={period}
        onChange={(value) => setPeriod(value as PeriodFilter)}
      />

      <FilterBar
        className={FILTER_BAR_CLASS}
        end={
          <Search
            placeholder={t('page.search')}
            value={search}
            className="w-full sm:w-72"
            onChange={(event) => setSearch(event.target.value)}
            onClear={() => setSearch('')}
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
          onRemove={() => setStatus('all')}
        >
          {({ onClose }) => (
            <FilterOptions
              options={[
                { value: 'done_today', label: t('page.filters.doneToday') },
                { value: 'pending', label: t('page.filters.pending') },
              ]}
              value={status}
              onSelect={(value) => setStatus(value as StatusFilter)}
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
          onRemove={() => setType('all')}
        >
          {({ onClose }) => (
            <FilterOptions
              options={[
                { value: 'objective', label: t('page.filters.objective') },
                { value: 'regular', label: t('page.filters.regular') },
              ]}
              value={type}
              onSelect={(value) => setType(value as TypeFilter)}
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
          onRemove={() => setVisibility('all')}
        >
          {({ onClose }) => (
            <FilterOptions
              options={[
                { value: 'public', label: t('page.filters.public') },
                { value: 'private', label: t('page.filters.private') },
              ]}
              value={visibility}
              onSelect={(value) => setVisibility(value as VisibilityFilter)}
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
  )
}
