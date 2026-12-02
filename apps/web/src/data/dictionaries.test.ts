import { describe, expect, it } from 'vitest'
import { dictionaries } from '@/data/dictionaries'

type Shape = string | Shape[] | { [key: string]: Shape }

// Strings become a marker; links and kinds keep their value because they must match across locales.
// A link's query is excluded: it carries translated text (the WhatsApp message).
const shapeOf = (value: unknown, key = ''): Shape => {
  if (Array.isArray(value)) return value.map((item) => shapeOf(item))
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => [k, shapeOf(v, k)]),
    )
  }
  if (key === 'href') return String(value).split('?')[0]!
  return key === 'kind' ? String(value) : typeof value
}

const strings = (value: unknown): string[] => {
  if (typeof value === 'string') return [value]
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings)
  return []
}

describe('es/en dictionaries', () => {
  it('have the same keys, list lengths, links, and kinds', () => {
    expect(shapeOf(dictionaries.en)).toEqual(shapeOf(dictionaries.es))
  })

  it.each(['es', 'en'] as const)('have no empty strings (%s)', (locale) => {
    for (const text of strings(dictionaries[locale])) {
      expect(text.trim()).not.toBe('')
    }
  })

  it('translate the copy instead of repeating Spanish', () => {
    expect(dictionaries.en.site.message).not.toBe(dictionaries.es.site.message)
    expect(dictionaries.en.uiLabels.skipToContent).not.toBe(dictionaries.es.uiLabels.skipToContent)
  })
})
