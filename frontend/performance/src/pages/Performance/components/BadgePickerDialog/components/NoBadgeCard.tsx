import { Typography } from '@mocha/design-system'
import { Ban } from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import { CARD_BASE, CARD_IDLE, CARD_SELECTED } from '../constants'
import { SelectedMark } from './SelectedMark'

interface NoBadgeCardProps {
  selected: boolean
  busy: boolean
  onSelect: () => void
}

/** The "no badge" choice, first in the picker. */
export function NoBadgeCard({ selected, busy, onSelect }: NoBadgeCardProps) {
  const t = useT('profile')

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-busy={busy || undefined}
      onClick={onSelect}
      className={`${CARD_BASE} items-center ${selected ? CARD_SELECTED : CARD_IDLE} ${busy ? 'opacity-70' : ''}`}
    >
      <span
        className="flex size-12 shrink-0 items-center justify-center rounded-full border border-dashed border-outline-3 text-content-secondary"
        aria-hidden
      >
        <Ban className="size-5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center justify-between gap-2">
          <Typography as="span" variant="body-2" weight="semibold">
            {t('badges.picker.none')}
          </Typography>
          {selected && (
            <SelectedMark label={t('badges.picker.selected')} />
          )}
        </span>
        <Typography as="span" variant="caption" color="secondary">
          {t('badges.picker.noneHint')}
        </Typography>
      </span>
    </button>
  )
}
