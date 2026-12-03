import { Search, SegmentButton } from '@mocha/design-system'
import type { Period } from '@mocha-demo/api-types'
import { common } from '@mocha-demo/i18n'
import { useAtom } from 'jotai'
import { goalsText } from '../../../i18n'
import { goalFiltersAtom, type GoalFilters as Filters } from '../../../state'

/** Status, period and search. They live in a Jotai atom, so they survive leaving the page. */
export function GoalFilters() {
  const t = goalsText.useT()
  const tc = common.useT()
  const [filters, setFilters] = useAtom(goalFiltersAtom)
  const set = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    setFilters((current) => ({ ...current, [key]: value }))

  return (
    <div className="gl:flex gl:flex-col gl:gap-3">
      <div className="gl:flex gl:flex-wrap gl:items-center gl:gap-3">
        <SegmentButton
          size="sm"
          value={filters.status}
          onChange={(value) => set('status', value as Filters['status'])}
          options={[
            { value: 'active', label: t('goals.filters.active') },
            { value: 'archived', label: t('goals.filters.archived') },
          ]}
        />
        <Search
          placeholder={t('goals.filters.searchPlaceholder')}
          aria-label={t('goals.filters.search')}
          value={filters.search}
          onChange={(event) => set('search', event.target.value)}
          onClear={() => set('search', '')}
          className="gl:w-full gl:sm:ml-auto gl:sm:w-72"
        />
      </div>
      <SegmentButton
        fullWidth
        value={filters.period}
        onChange={(value) => set('period', value as 'all' | Period)}
        options={[
          { value: 'all', label: t('goals.filters.all') },
          { value: 'daily', label: tc('periods.daily') },
          { value: 'weekly', label: tc('periods.weekly') },
          { value: 'monthly', label: tc('periods.monthly') },
        ]}
      />
    </div>
  )
}
