import { describe, expect, it } from 'vitest'
import { dictionaries, LOCALES } from '@/data/dictionaries'

describe.each(LOCALES)('seo copy (%s)', (locale) => {
  const { seo, site } = dictionaries[locale]

  it('names the brand in every page title', () => {
    expect(seo.home.title).toContain(site.name)
    expect(seo.notFound.title).toContain(site.name)
  })

  it('keeps descriptions short enough for search snippets', () => {
    expect(seo.home.description.length).toBeLessThanOrEqual(220)
  })

  it('uses an Open Graph locale such as es_AR', () => {
    expect(seo.ogLocale).toMatch(/^[a-z]{2}_[A-Z]{2}$/)
  })
})

describe('seo copy translation', () => {
  it('differs between locales', () => {
    expect(dictionaries.en.seo.home.title).not.toBe(dictionaries.es.seo.home.title)
    expect(dictionaries.en.seo.home.description).not.toBe(dictionaries.es.seo.home.description)
  })
})
