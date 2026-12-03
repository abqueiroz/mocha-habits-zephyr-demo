import { DesignSystemLocaleProvider, type DesignSystemMessages } from '@mocha/design-system'
import { languageAtom } from '@mocha-demo/state'
import { useAtomValue } from 'jotai'
import { useEffect, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { i18n } from './instance'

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

/** The design system's components (dates, pagination, close buttons) in the active language. */
export function DesignSystemLocale({ children }: { children: ReactNode }) {
  const { t } = useTranslation('common', { i18n })
  const messages = t('designSystem', { returnObjects: true }) as unknown as DesignSystemMessages
  return (
    <DesignSystemLocaleProvider locale={i18n.language} messages={messages}>
      {children}
    </DesignSystemLocaleProvider>
  )
}
