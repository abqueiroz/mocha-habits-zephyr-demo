// From Mocha Habits (frontend/src/lib/theme.ts and lib/theme-provider.tsx).
import { useTheme, type UseThemeReturn } from '@mocha/design-system'
import { createContext, use, useEffect, type ReactNode } from 'react'

/*
 * The theme is the design system's `useTheme`, served by one provider through
 * a React context, as in Mocha. The remotes' pages render inside the shell's
 * tree, under its provider, and this package is a Module Federation
 * singleton, so the shell and every remote read the same context object.
 * A remote's standalone page mounts its own provider.
 */
export const ThemeModeContext = createContext<UseThemeReturn | null>(null)

export function useThemeMode() {
  const theme = use(ThemeModeContext)
  if (!theme) throw new Error('useThemeMode must be used inside <ThemeModeProvider>')
  return theme
}

/*
 * What the browser paints around the page on phones (status bar, PWA title
 * bar): the same color as the top of the shell in each theme. The values are
 * surface-1 and surface-canvas from the design system, as hex because the
 * meta tag takes no CSS variables.
 */
const THEME_COLOR = { light: '#fefdf9', dark: '#09100a' }

/** `useTheme` keeps local state, so a single instance has to serve the app. */
export function ThemeModeProvider({ children }: { children: ReactNode }) {
  const theme = useTheme({ storageKey: 'mocha-theme' })
  const { resolvedTheme } = theme

  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', THEME_COLOR[resolvedTheme === 'dark' ? 'dark' : 'light'])
  }, [resolvedTheme])

  return <ThemeModeContext value={theme}>{children}</ThemeModeContext>
}
