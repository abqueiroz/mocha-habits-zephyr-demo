// From Mocha Habits (frontend/src/components/filter-options.tsx)
import { Typography } from '@mocha/design-system'
import { Check } from 'lucide-react'

export interface FilterOption<T> {
  value: T
  label: string
  /** Shortcuts that stand apart from the plain list, such as "Today". */
  emphasis?: boolean
}

interface FilterOptionsProps<T> {
  options: Array<FilterOption<T>>
  /** The option in effect, which is marked so the person sees what is applied. */
  value: T | null | undefined
  onSelect: (value: T) => void
  /** The popover's close, from `FilterItem`'s render prop. */
  onClose: () => void
  /** Shown when there is nothing to choose from. */
  emptyLabel?: string
  /** Long lists (goals, challenges) scroll inside the popover. */
  scrollable?: boolean
}

/** The choices inside a filter popover, with the current one checked. */
export function FilterOptions<T extends string | number>({
  options,
  value,
  onSelect,
  onClose,
  emptyLabel,
  scrollable = false,
}: FilterOptionsProps<T>) {
  return (
    <div
      className={`flex min-w-48 flex-col gap-1 p-1 ${scrollable ? 'max-h-60 overflow-y-auto' : ''}`}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={`${option.value}${option.emphasis ? ':emphasis' : ''}`}
            type="button"
            aria-pressed={selected}
            onClick={() => {
              onSelect(option.value)
              onClose()
            }}
            className={`flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-surface-3 ${
              selected ? 'bg-surface-2 font-medium text-primary-main' : ''
            } ${option.emphasis ? 'font-medium' : ''}`}
          >
            <span className="min-w-0 truncate">{option.label}</span>
            {selected && <Check className="size-4 shrink-0" aria-hidden />}
          </button>
        )
      })}
      {options.length === 0 && emptyLabel && (
        <Typography as="p" variant="caption" color="secondary" className="p-2">
          {emptyLabel}
        </Typography>
      )}
    </div>
  )
}
