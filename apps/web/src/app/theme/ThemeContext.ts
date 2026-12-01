import { createContext } from 'react'
import type { ThemeName } from '@/styles/tokens'

export type ThemeContextValue = {
  theme: ThemeName
  toggleTheme: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)
