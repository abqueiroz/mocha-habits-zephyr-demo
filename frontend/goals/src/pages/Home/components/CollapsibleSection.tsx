import { useState, type ReactNode } from 'react'
import { Typography } from '@mocha/design-system'
import { ArrowRight, ChevronDown } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { useT } from '@mocha-demo/messages'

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

export function CollapsibleSection({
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
