import { Button } from '@mocha/design-system'
import { useT } from '@mocha-demo/messages'

interface YearPickerProps {
  years: number[]
  year?: number
  onChange: (year?: number) => void
}

/** The graph's period: the last 12 months, or a calendar year. */
export function YearPicker({ years, year, onChange }: YearPickerProps) {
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
