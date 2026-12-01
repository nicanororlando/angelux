import { en } from '@/data/en'
import { es } from '@/data/es'
import type { Dictionary, Locale } from '@/data/types'

export const DEFAULT_LOCALE: Locale = 'es'

export const LOCALES: readonly Locale[] = ['es', 'en']

/** BCP 47 tags for `<html lang>` and `Intl`. */
export const LOCALE_TAGS: Record<Locale, string> = { es: 'es-AR', en: 'en' }

export const dictionaries: Record<Locale, Dictionary> = { es, en }
