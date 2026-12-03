// From Mocha Habits (frontend/src/components/copy-id.tsx)
import { CopyButton } from '@mocha/design-system'
import { useT } from '@mocha-demo/messages'

/** The design system's copy button, with the app's texts. */
export function CopyId({ value, label }: { value: string; label?: string }) {
  const t = useT('components')
  return (
    <CopyButton
      value={value}
      copiedMessage={label ?? t('copyId.copied')}
      errorMessage={t('copyId.failed')}
      aria-label={t('copyId.label', { value })}
    />
  )
}
