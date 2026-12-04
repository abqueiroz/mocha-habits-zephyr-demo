import { createElement } from 'react'
import { Lock } from 'lucide-react'
import type { BadgeCategory, BadgeTier } from '@mocha-demo/api-types'
import { badgeIcon, toTier } from '../utils/badges'

/* Bronze → silver → gold → diamond: each tier a little richer than the last. */
const TIER_MEDAL: Record<BadgeTier, string> = {
  1: 'bg-linear-to-br from-warning-subtle to-error-subtle text-warning-deep ring-warning-bold/35',
  2: 'bg-linear-to-br from-surface-1 to-surface-4 text-content-secondary ring-outline-3',
  3: 'bg-linear-to-br from-warning-subtle to-warning-main/70 text-warning-deep ring-warning-main/70',
  4: 'bg-linear-to-br from-info-subtle via-primary-subtle to-accent-primary-subtle text-info-deep ring-info-main/70',
}

/** The glow that sets the two top tiers apart, on the large medal only. */
const TIER_GLOW: Record<BadgeTier, string> = {
  1: '',
  2: '',
  3: 'shadow-[0_0_0_3px_var(--color-warning-subtle)]',
  4: 'shadow-[0_0_0_3px_var(--color-info-subtle),0_0_14px_var(--color-info-main)]',
}

const SIZE = {
  sm: { medal: 'size-6 ring-1', icon: 'size-3.5', lock: 'size-3' },
  md: { medal: 'size-8 ring-1', icon: 'size-4', lock: 'size-3' },
  lg: { medal: 'size-12 ring-2', icon: 'size-6', lock: 'size-3.5' },
} as const

interface BadgeMedalProps {
  id: string
  category: BadgeCategory
  tier: number
  /** `sm` sits on the avatar; `lg` fills a picker card. */
  size?: keyof typeof SIZE
  /** Not earned yet: drawn blurred and grey, with a sharp lock on top. */
  locked?: boolean
  className?: string
}

/** The round medal of a badge. Decorative: callers give the words. */
export function BadgeMedal({
  id,
  category,
  tier,
  size = 'sm',
  locked = false,
  className = '',
}: BadgeMedalProps) {
  const level = toTier(tier)
  const dims = SIZE[size]

  return (
    <span className={`relative inline-flex shrink-0 ${className}`} aria-hidden>
      <span
        className={`flex items-center justify-center rounded-full ring-inset ${dims.medal} ${TIER_MEDAL[level]} ${
          size === 'lg' && !locked ? TIER_GLOW[level] : ''
        } ${locked ? 'blur-[3px] grayscale opacity-60' : ''}`}
      >
        {createElement(badgeIcon(id, category), {
          className: dims.icon,
          strokeWidth: 2.25,
        })}
      </span>
      {locked && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex items-center justify-center rounded-full border border-outline-1 bg-surface-1 p-1 text-content-secondary shadow-xs">
            <Lock className={dims.lock} />
          </span>
        </span>
      )}
    </span>
  )
}
