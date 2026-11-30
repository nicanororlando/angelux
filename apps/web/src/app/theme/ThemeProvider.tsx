import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { applyTheme, resolveTheme, storeTheme, systemThemeQuery } from '@/app/theme/theme'
import { ThemeContext } from '@/app/theme/ThemeContext'

type ThemeProviderProps = {
  children: ReactNode
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = useState(resolveTheme)

  useEffect(() => applyTheme(theme), [theme])

  useEffect(() => {
    const sync = () => setTheme(resolveTheme())
    const query = systemThemeQuery()
    query.addEventListener('change', sync)
    window.addEventListener('storage', sync)
    return () => {
      query.removeEventListener('change', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark'
    storeTheme(next)
    setTheme(next)
  }, [theme])

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme])

  return <ThemeContext value={value}>{children}</ThemeContext>
}
