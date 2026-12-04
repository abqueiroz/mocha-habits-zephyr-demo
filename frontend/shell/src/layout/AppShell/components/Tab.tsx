import type { LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router'

type TabProps = {
  icon: LucideIcon
  label: string
  active: boolean
  badge?: boolean
  disabled?: boolean
} & ({ to: string; end: boolean } | { onClick: () => void })

/** A tab of the phone's bottom bar: a link to a page, or a button. */
export function Tab({
  icon: Icon,
  label,
  active,
  badge = false,
  disabled = false,
  ...props
}: TabProps) {
  const className =
    'group/tab flex min-w-0 flex-1 flex-col items-center gap-1 pt-2 pb-1.5 text-[11px] font-medium leading-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-main'
  const content = (
    <>
      <span
        className={`relative flex h-7 w-12 items-center justify-center rounded-control transition-colors duration-150 ${active
          ? 'bg-primary-subtle/60 text-primary-main'
          : 'text-content-secondary group-active/tab:bg-action-hover'
          }`}
      >
        <Icon className="size-[22px]" strokeWidth={active ? 2.25 : 1.9} aria-hidden />
        {badge && (
          <span
            className="absolute top-0.5 right-2 size-2 rounded-full bg-error-main ring-2 ring-surface-1"
            aria-hidden
          />
        )}
      </span>
      <span className={`truncate ${active ? 'text-primary-main' : 'text-content-secondary'}`}>
        {label}
      </span>
    </>
  )

  if (disabled) {
    return (
      <button type="button" disabled className={`${className} opacity-50`}>
        {content}
      </button>
    )
  }
  if ('to' in props) {
    return (
      <NavLink
        to={props.to}
        end={props.end}
        className={className}
        aria-current={active ? 'page' : undefined}
      >
        {content}
      </NavLink>
    )
  }
  return (
    <button type="button" className={className} onClick={props.onClick}>
      {content}
    </button>
  )
}
