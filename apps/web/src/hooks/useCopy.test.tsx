import { render, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { LocaleProvider } from '@/app/locale/LocaleProvider'
import { dictionaries } from '@/data/dictionaries'
import type { Locale } from '@/data/types'
import { useCopy } from '@/hooks/useCopy'

const wrapperFor =
  (locale: Locale) =>
  ({ children }: { children: ReactNode }) => (
    <LocaleProvider locale={locale}>{children}</LocaleProvider>
  )

afterEach(() => {
  document.documentElement.lang = ''
})

describe('useCopy', () => {
  it('returns the Spanish dictionary by default', () => {
    const { result } = renderHook(() => useCopy())
    expect(result.current).toBe(dictionaries.es)
  })

  it.each(['es', 'en'] as const)('returns the %s dictionary inside LocaleProvider', (locale) => {
    const { result } = renderHook(() => useCopy(), { wrapper: wrapperFor(locale) })
    expect(result.current).toBe(dictionaries[locale])
  })
})

describe('LocaleProvider', () => {
  it.each([
    ['es', 'es-AR'],
    ['en', 'en'],
  ] as const)('sets <html lang> for %s to %s', (locale, tag) => {
    render(<LocaleProvider locale={locale}>content</LocaleProvider>)
    expect(document.documentElement.lang).toBe(tag)
  })
})
