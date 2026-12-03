import { Chip, ContributionGraph, Typography } from '@mocha/design-system'
import type { ContributionDay, PerformanceView } from '@mocha-demo/api-types'
import { common, formatDate, i18n, weekdayName } from '@mocha-demo/i18n'
import { SectionCard } from '@mocha-demo/ui'
import { useAtom } from 'jotai'
import { MessageSquareText } from 'lucide-react'
import { useEffect, useRef, type MouseEvent } from 'react'
import { performanceText } from '../../../i18n'
import { selectedDayAtom } from '../../../state'

function DayDetails({ data, date }: { data: PerformanceView; date: string | null }) {
  const t = performanceText.useT()
  const tc = common.useT()
  if (!date) {
    return (
      <Typography as="p" variant="body-2" color="secondary">
        {t('day.hint')}
      </Typography>
    )
  }

  const day = data.contributions.find((item) => item.date === date)
  return (
    <div className="pf:flex pf:flex-col pf:gap-2">
      <div className="pf:flex pf:flex-wrap pf:items-center pf:gap-2">
        <Typography as="p" variant="body-1" weight="medium" className="pf:font-display">
          {formatDate(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </Typography>
        {day && (
          <>
            <Chip size="sm" variant="subtle" color="success" label={t('day.checkIns', { count: day.count })} />
            <Chip size="sm" variant="subtle" color="warning" label={tc('points', { count: day.points })} />
          </>
        )}
      </div>
      {day ? (
        <ul className="pf:flex pf:flex-col pf:gap-1">
          {day.goals.map(({ goal, note }) => (
            <li key={goal}>
              <Typography as="span" variant="body-2" weight="medium">
                {data.contributionGoals[goal]?.title}
              </Typography>
              {note && (
                <Typography as="span" variant="body-2" color="secondary" className="pf:ml-2 pf:inline-flex pf:items-center pf:gap-1">
                  <MessageSquareText className="pf:size-3.5" aria-hidden />
                  {note}
                </Typography>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <Typography as="p" variant="body-2" color="secondary">
          {t('day.none')}
        </Typography>
      )}
    </div>
  )
}

/**
 * The design system's ContributionGraph and, under it, what the chosen day
 * holds. The graph has no selection of its own: as in Mocha, a click on the
 * wrapper reads the cell's `data-date`. The selection lives in a Jotai atom
 * and is marked on the cell with `data-selected`.
 */
export function GraphCard({ data }: { data: PerformanceView }) {
  const t = performanceText.useT()
  const [selected, setSelected] = useAtom(selectedDayAtom)
  const wrapper = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const cells = wrapper.current?.querySelectorAll<HTMLElement>('[data-date]') ?? []
    for (const cell of cells) cell.toggleAttribute('data-selected', cell.dataset.date === selected)
  }, [selected, data])

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    const date = (event.target as HTMLElement).closest<HTMLElement>('[data-date]')?.dataset.date
    if (date) setSelected(date === selected ? null : date)
  }

  const tooltip = (date: string, day: ContributionDay | undefined) =>
    t('graph.day', { count: day?.count ?? 0, date: formatDate(date, { dateStyle: 'long' }) })

  return (
    <SectionCard title={t('graph.title')} description={t('graph.description')}>
      <div
        ref={wrapper}
        onClick={onClick}
        className="pf:[&_[data-date]]:cursor-pointer pf:[&_[data-selected]]:outline-2 pf:[&_[data-selected]]:outline-offset-1 pf:[&_[data-selected]]:outline-content-primary"
      >
        <ContributionGraph
          range={data.range}
          days={data.contributions}
          locale={i18n.language}
          weekdayLabels={[0, 1, 2, 3, 4, 5, 6].map((weekday) => (weekday % 2 ? weekdayName(weekday) : ''))}
          lessLabel={t('graph.less')}
          moreLabel={t('graph.more')}
          aria-label={t('graph.aria', { from: formatDate(data.range.from), to: formatDate(data.range.to) })}
          formatTooltip={tooltip}
        />
      </div>
      <div className="pf:rounded-xl pf:border pf:border-outline-1 pf:bg-surface-2 pf:p-4">
        <DayDetails data={data} date={selected} />
      </div>
    </SectionCard>
  )
}
