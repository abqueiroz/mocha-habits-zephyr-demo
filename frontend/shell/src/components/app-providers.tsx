import { Toaster, TooltipProvider } from '@mocha/design-system'
import { DesignSystemLocale, useLanguageSync } from '@mocha-demo/i18n'
import { useApplyTheme } from '@mocha-demo/state'
import type { ReactNode } from 'react'

/**
 * The shell owns the document: it applies the theme and language that the
 * Jotai atoms hold, and mounts the design system's providers and toaster
 * once. Remotes only read the atoms and call showSnackbar.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  useApplyTheme()
  useLanguageSync()
  return (
    <DesignSystemLocale>
      <TooltipProvider>
        {children}
        <Toaster />
      </TooltipProvider>
    </DesignSystemLocale>
  )
}
