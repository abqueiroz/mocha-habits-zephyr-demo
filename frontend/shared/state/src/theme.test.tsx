import { jest } from '@jest/globals'
import { act, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { ThemeModeProvider, useThemeMode } from './theme'

const wrapper = ({ children }: { children: ReactNode }) => <ThemeModeProvider>{children}</ThemeModeProvider>

function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useThemeMode()
  return <button onClick={toggleTheme}>{resolvedTheme}</button>
}

beforeEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
  document.head.innerHTML = '<meta name="theme-color" content="">'
})

describe('ThemeModeProvider', () => {
  it('follows the system theme (light in jsdom) when nothing is saved', () => {
    const { result } = renderHook(() => useThemeMode(), { wrapper })

    expect(result.current.theme).toBe('system')
    expect(result.current.resolvedTheme).toBe('light')
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#fefdf9')
  })

  it('starts from the saved choice', () => {
    localStorage.setItem('mocha-theme', 'dark')
    const { result } = renderHook(() => useThemeMode(), { wrapper })

    expect(result.current.resolvedTheme).toBe('dark')
    expect(document.documentElement).toHaveClass('dark')
  })

  it('toggles the theme, saves it and paints the status bar to match', async () => {
    render(<ThemeToggle />, { wrapper })

    await userEvent.click(screen.getByRole('button', { name: 'light' }))

    expect(screen.getByRole('button', { name: 'dark' })).toBeInTheDocument()
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem('mocha-theme')).toBe('dark')
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#09100a')
  })

  it('sets an explicit theme', () => {
    const { result } = renderHook(() => useThemeMode(), { wrapper })

    act(() => result.current.setTheme('dark'))

    expect(result.current.theme).toBe('dark')
  })
})

describe('useThemeMode()', () => {
  it('explains the mistake when used outside the provider', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => renderHook(() => useThemeMode())).toThrow('useThemeMode must be used inside <ThemeModeProvider>')
  })
})
