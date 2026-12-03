import { atom, useAtomValue } from 'jotai'
import { atomWithStorage } from 'jotai/utils'
import { useEffect } from 'react'

export type ThemePreference = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

/**
 * The person's choice, kept in localStorage. `getOnInit` reads it before the
 * first render, so a dark-theme page never flashes light.
 *
 * Why an atom and not a React context (as in Mocha): with Module Federation
 * each remote renders its own tree. A context needs one provider above every
 * consumer; an atom only needs ONE module instance, which `jotai` and
 * `@mocha-demo/state` being MF singletons guarantee. The shell writes it, any
 * remote reads it.
 */
export const themePreferenceAtom = atomWithStorage<ThemePreference>('mocha-theme', 'system', undefined, {
  getOnInit: true,
})

const darkQuery = () =>
  typeof window === 'undefined' ? null : window.matchMedia('(prefers-color-scheme: dark)')

/** The OS setting, kept current while something reads it. */
const systemThemeAtom = atom<ResolvedTheme>(darkQuery()?.matches ? 'dark' : 'light')
systemThemeAtom.onMount = (set) => {
  const query = darkQuery()
  if (!query) return
  const update = () => set(query.matches ? 'dark' : 'light')
  update()
  query.addEventListener('change', update)
  return () => query.removeEventListener('change', update)
}

export const resolvedThemeAtom = atom<ResolvedTheme>((get) => {
  const preference = get(themePreferenceAtom)
  return preference === 'system' ? get(systemThemeAtom) : preference
})

/**
 * What the browser paints around the page on phones (status bar, PWA title
 * bar): the same color as the top of the shell in each theme. The values are
 * surface-1 and surface-canvas from the design system, as hex because the
 * meta tag takes no CSS variables. (Mocha's lib/theme-provider.tsx.)
 */
const THEME_COLOR: Record<ResolvedTheme, string> = { light: '#fefdf9', dark: '#09100a' }

/** Applies the theme to the document. Mount once, in the app that owns <html>. */
export function useApplyTheme() {
  const theme = useAtomValue(resolvedThemeAtom)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme])
  }, [theme])
}
