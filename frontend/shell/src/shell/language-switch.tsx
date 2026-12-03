// From Mocha Habits (frontend/src/i18n/language-switch.tsx). The choice is the
// shared `languageAtom`, so the remotes switch with the shell.
import { Button, Tooltip } from '@mocha/design-system'
import { changeLanguage, currentLanguage, useT } from '@mocha-demo/i18n'
import { LANGUAGES } from '@mocha-demo/state'
import { Languages } from 'lucide-react'

/**
 * Switches between the two languages. With two of them a toggle is one tap,
 * where a menu would be two. The choice is saved on the device.
 */
export function LanguageSwitch({ withLabel = false }: { withLabel?: boolean }) {
  const t = useT('common')
  const language = currentLanguage()
  const next = LANGUAGES.find((item) => item !== language) ?? LANGUAGES[0]
  const label = t('language.switchTo', { language: t(`language.names.${next}`) })

  return (
    <Tooltip content={label}>
      <Button
        variant="text"
        size={withLabel ? 'sm' : 'icon-sm'}
        onClick={() => void changeLanguage(next)}
        aria-label={label}
        leftIcon={withLabel ? <Languages className="size-4" aria-hidden /> : undefined}
        lang={next}
      >
        {withLabel ? (
          t(`language.names.${next}`)
        ) : (
          <span className="text-xs font-semibold tracking-wide">{t(`language.short.${language}`)}</span>
        )}
      </Button>
    </Tooltip>
  )
}
