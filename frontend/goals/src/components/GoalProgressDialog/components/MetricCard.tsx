import { Typography } from '@mocha/design-system'

interface MetricCardProps {
  label: string
  value: string
  highlight?: boolean
}

export function MetricCard({ label, value, highlight = false }: MetricCardProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-outline-1 bg-surface-1 px-2.5 py-2 text-center">
      <Typography as="span" variant="caption" color="secondary">
        {label}
      </Typography>
      <Typography
        as="span"
        variant="body-2"
        weight="semibold"
        color={highlight ? 'success' : 'primary'}
        className="mt-0.5 tabular-nums"
      >
        {value}
      </Typography>
    </div>
  )
}
