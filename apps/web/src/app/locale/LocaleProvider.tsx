import { useEffect, type ReactNode } from 'react'
import { LocaleContext } from '@/app/locale/LocaleContext'
import { LOCALE_TAGS } from '@/data/dictionaries'
import type { Locale } from '@/data/types'

type LocaleProviderProps = {
  locale: Locale
  children: ReactNode
}

export function LocaleProvider({ locale, children }: LocaleProviderProps) {
  useEffect(() => {
    document.documentElement.lang = LOCALE_TAGS[locale]
  }, [locale])

  return <LocaleContext value={locale}>{children}</LocaleContext>
}
