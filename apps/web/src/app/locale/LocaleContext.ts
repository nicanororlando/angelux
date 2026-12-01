import { createContext } from 'react'
import { DEFAULT_LOCALE } from '@/data/dictionaries'
import type { Locale } from '@/data/types'

export const LocaleContext = createContext<Locale>(DEFAULT_LOCALE)
