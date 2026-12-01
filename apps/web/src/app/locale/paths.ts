import { DEFAULT_LOCALE } from '@/data/dictionaries'
import type { Locale } from '@/data/types'

/** `/` for the default locale, `/{locale}/` otherwise. */
export const homePath = (locale: Locale) => (locale === DEFAULT_LOCALE ? '/' : `/${locale}/`)

/** Turns a section anchor (`#services`) into a link that also works away from the home page. */
export const toLocaleHref = (locale: Locale, anchor: string) => `${homePath(locale)}${anchor}`
