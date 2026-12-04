import { SegmentButton, Typography } from '@mocha/design-system'
import { Globe, Lock } from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import type { Visibility } from '@mocha-demo/api-types'

interface VisibilityFieldProps {
  value: Visibility
  onChange: (visibility: Visibility) => void
}

export function VisibilityField({ value, onChange }: VisibilityFieldProps) {
  const t = useT('goals')

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <Typography as="span" variant="caption" color="secondary">
          {t('dialog.visibility')}
        </Typography>
        <span className="inline-flex items-center gap-1 text-xs text-content-secondary">
          {value === 'public' ? (
            <>
              <Globe className="size-3 text-primary-main" aria-hidden />
              {t('dialog.visiblePublic')}
            </>
          ) : (
            <>
              <Lock className="size-3" aria-hidden />
              {t('dialog.visiblePrivate')}
            </>
          )}
        </span>
      </div>
      <SegmentButton
        fullWidth
        size="sm"
        options={[
          { value: 'private', label: t('dialog.private') },
          { value: 'public', label: t('dialog.public') },
        ]}
        value={value}
        onChange={(next) => onChange(next as Visibility)}
      />
    </div>
  )
}
