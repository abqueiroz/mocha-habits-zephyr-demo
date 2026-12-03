import {
  Button,
  Chip,
  ProgressBar,
  Skeleton,
  Typography,
} from '@mocha/design-system'
import { Award, Ban, Check } from 'lucide-react'
import { createElement, useId } from 'react'
import { ErrorState } from '@mocha-demo/ui'
import {
  FormDialog,
  FormDialogBody,
  FormDialogFooter,
} from '@mocha-demo/ui'
import { useT } from '@mocha-demo/messages'
import { errorMessage } from '@mocha-demo/messages'
import type { BadgeCategory, BadgeId, BadgeItem } from '@mocha-demo/api-types'
import { BadgeMedal } from './badge-icon'
import {
  BADGE_CATEGORIES,
  TIER_TEXT,
  badgeIcon,
  toTier,
  useBadgeText,
} from './badge-meta'
import { useBadges, useSelectBadge } from './badges-api'

const CARD_BASE =
  'flex w-full min-w-0 items-start gap-3 rounded-xl border p-3 text-left transition-[border-color,background-color,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-main'

const CARD_SELECTED =
  'border-primary-main bg-primary-subtle/15 ring-1 ring-primary-main/30'
const CARD_IDLE =
  'cursor-pointer border-outline-1 bg-surface-1 hover:border-outline-2 hover:bg-surface-2/40'
const CARD_LOCKED = 'cursor-not-allowed border-dashed border-outline-1 bg-surface-2/30'

function SelectedMark({ label }: { label: string }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary-subtle px-1.5 py-0.5 text-[10px] font-bold text-primary-main">
      <Check className="size-3" aria-hidden />
      {label}
    </span>
  )
}

function BadgeCard({
  badge,
  selected,
  busy,
  onSelect,
}: {
  badge: BadgeItem
  selected: boolean
  busy: boolean
  onSelect: () => void
}) {
  const t = useT('profile')
  const text = useBadgeText()
  const title = text.title(badge.id)
  const howTo = text.howTo(badge.category, badge.threshold)
  const tier = toTier(badge.tier)

  if (!badge.unlocked) {
    return (
      <button
        type="button"
        disabled
        aria-disabled="true"
        aria-label={t('badges.picker.lockedAria', {
          title,
          howTo,
          progress: badge.progress,
          threshold: badge.threshold,
        })}
        className={`${CARD_BASE} ${CARD_LOCKED}`}
      >
        <BadgeMedal
          id={badge.id}
          category={badge.category}
          tier={tier}
          size="lg"
          locked
        />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex items-start justify-between gap-2">
            <Typography as="span" variant="body-2" weight="semibold" className="min-w-0 break-words">
              {title}
            </Typography>
            <Typography as="span" variant="caption" color="secondary" className="shrink-0">
              {t('badges.picker.locked')}
            </Typography>
          </span>
          <Typography as="span" variant="caption" color="secondary">
            {howTo}
          </Typography>
          <span className="mt-1 flex items-center gap-2">
            <ProgressBar
              size="sm"
              className="flex-1"
              value={Math.min(badge.progress, badge.threshold)}
              max={badge.threshold}
              aria-label={t('badges.picker.progressAria', { title })}
            />
            <Typography
              as="span"
              variant="caption"
              weight="medium"
              color="secondary"
              className="shrink-0 tabular-nums"
            >
              {t('badges.picker.progress', {
                progress: Math.min(badge.progress, badge.threshold),
                threshold: badge.threshold,
              })}
            </Typography>
          </span>
        </span>
      </button>
    )
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={t('badges.picker.selectAria', { title })}
      aria-busy={busy || undefined}
      onClick={onSelect}
      className={`${CARD_BASE} ${selected ? CARD_SELECTED : CARD_IDLE} ${busy ? 'opacity-70' : ''}`}
    >
      <BadgeMedal id={badge.id} category={badge.category} tier={tier} size="lg" />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-start justify-between gap-2">
          <Typography as="span" variant="body-2" weight="semibold" className="min-w-0 break-words">
            {title}
          </Typography>
          {selected && <SelectedMark label={t('badges.picker.selected')} />}
        </span>
        <Typography as="span" variant="caption" color="secondary">
          {text.description(badge.id)}
        </Typography>
        <Typography
          as="span"
          variant="caption"
          weight="semibold"
          className={TIER_TEXT[tier]}
        >
          {text.tier(tier)} · {t('badges.picker.unlocked')}
        </Typography>
      </span>
    </button>
  )
}

function CategorySection({
  category,
  badges,
  selectedId,
  pendingId,
  onSelect,
}: {
  category: BadgeCategory
  badges: BadgeItem[]
  selectedId: BadgeId | null
  pendingId: BadgeId | null | undefined
  onSelect: (id: BadgeId) => void
}) {
  const t = useT('profile')
  const text = useBadgeText()
  const headingId = useId()
  const unlocked = badges.filter((badge) => badge.unlocked).length

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {createElement(badgeIcon('', category), {
            className: 'size-4 text-content-secondary',
            'aria-hidden': true,
          })}
          <Typography as="h3" id={headingId} variant="body-2" weight="semibold">
            {text.category(category)}
          </Typography>
        </div>
        <Typography as="span" variant="caption" color="secondary" className="tabular-nums">
          {t('badges.picker.categoryCount', { unlocked, total: badges.length })}
        </Typography>
      </div>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {badges.map((badge) => (
          <li key={badge.id} className="flex min-w-0">
            <BadgeCard
              badge={badge}
              selected={badge.id === selectedId}
              busy={pendingId === badge.id}
              onSelect={() => onSelect(badge.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Owner only: every badge, earned or not, and the one shown on the profile. */
export function BadgePickerDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const t = useT('profile')
  const badges = useBadges({ enabled: open })
  const select = useSelectBadge()

  const data = badges.data
  const selectedId = data?.selectedBadgeId ?? null
  const pendingId = select.isPending ? select.variables : undefined
  const unlockedCount = data?.badges.filter((badge) => badge.unlocked).length ?? 0

  const choose = (id: BadgeId | null) => {
    if (select.isPending || id === selectedId) return
    select.mutate(id, { onSuccess: () => onOpenChange(false) })
  }

  const handleOpenChange = (next: boolean) => {
    if (!next) select.reset()
    onOpenChange(next)
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={handleOpenChange}
      size="lg"
      icon={Award}
      title={t('badges.picker.title')}
      description={t('badges.picker.description')}
      badge={
        data ? (
          <Chip
            size="sm"
            variant="subtle"
            color={unlockedCount > 0 ? 'success' : 'default'}
            label={t('badges.picker.count', {
              unlocked: unlockedCount,
              total: data.badges.length,
            })}
          />
        ) : undefined
      }
    >
      <FormDialogBody>
        {badges.isError && !data ? (
          <ErrorState
            title={t('badges.picker.loadError')}
            onRetry={() => badges.refetch()}
            retrying={badges.isFetching}
          />
        ) : !data ? (
          <Skeleton variant="card-list" lines={4} />
        ) : (
          <>
            <button
              type="button"
              aria-pressed={selectedId === null}
              aria-busy={pendingId === null || undefined}
              onClick={() => choose(null)}
              className={`${CARD_BASE} items-center ${selectedId === null ? CARD_SELECTED : CARD_IDLE} ${pendingId === null ? 'opacity-70' : ''}`}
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
                  {selectedId === null && (
                    <SelectedMark label={t('badges.picker.selected')} />
                  )}
                </span>
                <Typography as="span" variant="caption" color="secondary">
                  {t('badges.picker.noneHint')}
                </Typography>
              </span>
            </button>

            {BADGE_CATEGORIES.map((category) => {
              const items = data.badges
                .filter((badge) => badge.category === category)
                .sort((a, b) => a.tier - b.tier || a.threshold - b.threshold)
              if (items.length === 0) return null
              return (
                <CategorySection
                  key={category}
                  category={category}
                  badges={items}
                  selectedId={selectedId}
                  pendingId={pendingId}
                  onSelect={choose}
                />
              )
            })}
          </>
        )}
      </FormDialogBody>
      <FormDialogFooter
        leading={
          // Pinned footer: the error stays on screen however far the list scrolls.
          <span role="alert" className="block min-w-0">
            {select.error && (
              <Typography as="span" variant="caption" color="error">
                {errorMessage(select.error)}
              </Typography>
            )}
          </span>
        }
      >
        <Button
          type="button"
          variant="outlined-secondary"
          onClick={() => handleOpenChange(false)}
        >
          {t('badges.picker.close')}
        </Button>
      </FormDialogFooter>
    </FormDialog>
  )
}
