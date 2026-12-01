import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ThemeProvider } from '@/app/theme/ThemeProvider'
import { bootstrapTheme, THEME_STORAGE_KEY } from '@/app/theme/theme'
import { useTheme } from '@/app/theme/useTheme'
import { setSystemTheme } from '@/test/matchMedia'

function Probe() {
  const { theme, toggleTheme } = useTheme()
  return (
    <button type="button" onClick={toggleTheme}>
      {theme}
    </button>
  )
}

const renderProvider = () =>
  render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>,
  )

const isDark = () => document.documentElement.classList.contains('dark')

describe('ThemeProvider', () => {
  it('follows the system preference when nothing is stored', () => {
    setSystemTheme('dark')
    renderProvider()
    expect(screen.getByRole('button')).toHaveTextContent('dark')
    expect(isDark()).toBe(true)
  })

  it('defaults to light when the system has no dark preference', () => {
    renderProvider()
    expect(screen.getByRole('button')).toHaveTextContent('light')
    expect(isDark()).toBe(false)
  })

  it('prefers the stored choice over the system', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    renderProvider()
    expect(isDark()).toBe(true)
  })

  it('toggles to the opposite theme and stores it when it differs from the system', async () => {
    renderProvider()
    await userEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button')).toHaveTextContent('dark')
    expect(isDark()).toBe(true)
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  })

  it('clears the stored choice when toggling back to the system theme', async () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    renderProvider()
    await userEvent.click(screen.getByRole('button'))
    expect(isDark()).toBe(false)
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull()
  })

  it('follows system changes while nothing is stored', () => {
    renderProvider()
    act(() => setSystemTheme('dark'))
    expect(isDark()).toBe(true)
  })

  it('keeps the stored choice when the system changes', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light')
    renderProvider()
    act(() => setSystemTheme('dark'))
    expect(isDark()).toBe(false)
  })

  it('syncs a choice made in another tab', () => {
    renderProvider()
    act(() => {
      localStorage.setItem(THEME_STORAGE_KEY, 'dark')
      window.dispatchEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY }))
    })
    expect(isDark()).toBe(true)
  })

  it('ignores invalid stored values', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'sepia')
    renderProvider()
    expect(isDark()).toBe(false)
  })
})

describe('useTheme', () => {
  it('throws outside ThemeProvider', () => {
    expect(() => render(<Probe />)).toThrow(/ThemeProvider/)
  })
})

describe('bootstrapTheme', () => {
  it('applies the resolved theme to the document before React renders', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    bootstrapTheme()
    expect(isDark()).toBe(true)
  })

  it('still applies the system theme when storage is unavailable', () => {
    const getItem = Storage.prototype.getItem
    Storage.prototype.getItem = () => {
      throw new Error('blocked')
    }
    try {
      setSystemTheme('dark')
      bootstrapTheme()
      expect(isDark()).toBe(true)
    } finally {
      Storage.prototype.getItem = getItem
    }
  })
})
