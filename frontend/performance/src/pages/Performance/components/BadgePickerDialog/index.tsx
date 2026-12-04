import { Button, Chip, Skeleton, Typography } from '@mocha/design-system'
import { Award } from 'lucide-react'
import { ErrorState, FormDialog, FormDialogBody, FormDialogFooter } from '@mocha-demo/ui'
import { errorMessage, useT } from '@mocha-demo/messages'
import { CategorySection } from './components/CategorySection'
import { NoBadgeCard } from './components/NoBadgeCard'
import { useBadgePicker } from './hooks/useBadgePicker'

interface BadgePickerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Owner only: every badge, earned or not, and the one shown on the profile. */
export function BadgePickerDialog({ open, onOpenChange }: BadgePickerDialogProps) {
  const t = useT('profile')
  const {
    badges,
    data,
    categories,
    selectedId,
    pendingId,
    unlockedCount,
    selectError,
    choose,
    handleOpenChange,
  } = useBadgePicker({ open, onOpenChange })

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
            <NoBadgeCard
              selected={selectedId === null}
              busy={pendingId === null}
              onSelect={() => choose(null)}
            />

            {categories.map(({ category, items }) => (
              <CategorySection
                key={category}
                category={category}
                badges={items}
                selectedId={selectedId}
                pendingId={pendingId}
                onSelect={choose}
              />
            ))}
          </>
        )}
      </FormDialogBody>
      <FormDialogFooter
        leading={
          // Pinned footer: the error stays on screen however far the list scrolls.
          <span role="alert" className="block min-w-0">
            {selectError && (
              <Typography as="span" variant="caption" color="error">
                {errorMessage(selectError)}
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
