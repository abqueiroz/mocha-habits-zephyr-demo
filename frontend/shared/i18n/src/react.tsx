import { DesignSystemLocaleProvider, type DesignSystemMessages } from '@mocha/design-system'
import { languageAtom } from '@mocha-demo/state'
import { useAtomValue } from 'jotai'
import { Fragment, useEffect, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { currentLanguage, i18n } from './instance'

/**
 * Follows the language atom: switches i18next and <html lang>. Mount once, in
 * the app that owns the document (the shell, or a remote's standalone page).
 */
export function useLanguageSync() {
  const language = useAtomValue(languageAtom)
  useEffect(() => {
    if (i18n.language !== language) void i18n.changeLanguage(language)
    document.documentElement.lang = language
  }, [language])
}

/**
 * Re-renders the whole app when the language changes, including the parts
 * that format dates and numbers outside React (format.ts). A switch is rare,
 * and the query cache survives it, so nothing is fetched again.
 *
 * The design system's own words (pagination, screen-reader labels, date
 * formats) come from `common.designSystem`, so every word lives in our files.
 * (Mocha's i18n/language-boundary.tsx.)
 */
export function LanguageBoundary({ children }: { children: ReactNode }) {
  const { t } = useTranslation('common', { i18n })
  const messages = t('designSystem', { returnObjects: true }) as unknown as DesignSystemMessages
  return (
    <DesignSystemLocaleProvider locale={currentLanguage()} messages={messages}>
      <Fragment key={i18n.resolvedLanguage}>{children}</Fragment>
    </DesignSystemLocaleProvider>
  )
}
