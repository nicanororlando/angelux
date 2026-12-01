import type { ThemeName } from '@/styles/tokens'

export const THEME_STORAGE_KEY = 'angelux-theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

const isThemeName = (value: unknown): value is ThemeName => value === 'light' || value === 'dark'

// Storage can throw when site data is blocked; the theme must still apply.
export function readStoredTheme(): ThemeName | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY)
    return isThemeName(value) ? value : null
  } catch {
    return null
  }
}

export const systemThemeQuery = () => window.matchMedia(DARK_QUERY)

export const getSystemTheme = (): ThemeName => (systemThemeQuery().matches ? 'dark' : 'light')

export const resolveTheme = (): ThemeName => readStoredTheme() ?? getSystemTheme()

/**
 * Stores an explicit choice only when it differs from the system; choosing the system theme
 * clears the override so the site follows future system changes again.
 */
export function storeTheme(theme: ThemeName) {
  try {
    if (theme === getSystemTheme()) localStorage.removeItem(THEME_STORAGE_KEY)
    else localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Not persisted; the choice still applies for this page view.
  }
}

export function applyTheme(theme: ThemeName) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', theme)
}

/** Runs before React renders so the first paint already uses the right theme. */
export const bootstrapTheme = () => applyTheme(resolveTheme())
