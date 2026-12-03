import { describe, expect, it } from 'vitest'
import { homePath } from '@/app/locale/paths'
import { HREFLANG, PUBLIC_SITE_URL, SITEMAP_PAGES } from '@/config/site'
import { dictionaries, LOCALE_TAGS, LOCALES } from '@/data/dictionaries'
import indexHtml from '../../index.html?raw'

describe('site config', () => {
  it('is an absolute https origin without a trailing slash', () => {
    expect(PUBLIC_SITE_URL).toMatch(/^https:\/\/[^/]+$/)
  })

  it('uses the same language tags as the app', () => {
    expect(HREFLANG).toEqual(LOCALE_TAGS)
  })

  it('lists the home page of every locale in the sitemap', () => {
    const [home] = SITEMAP_PAGES
    for (const locale of LOCALES) expect(home?.[locale]).toBe(homePath(locale))
  })
})

describe('index.html static head', () => {
  const { seo } = dictionaries.es

  it('carries the default title and description for crawlers without JavaScript', () => {
    expect(indexHtml).toContain(`<title data-seo-default>${seo.home.title}</title>`)
    expect(indexHtml).toContain(seo.home.description)
  })

  it('has the Open Graph, Twitter and JSON-LD tags', () => {
    for (const property of [
      'og:type',
      'og:site_name',
      'og:title',
      'og:description',
      'og:image',
      'og:url',
    ]) {
      expect(indexHtml).toContain(`property="${property}"`)
    }
    expect(indexHtml).toContain('name="twitter:card" content="summary_large_image"')
    expect(indexHtml).toContain('rel="apple-touch-icon"')
    expect(indexHtml).toContain('<script type="application/ld+json">')
  })

  it('never hard-codes the domain', () => {
    expect(indexHtml).not.toContain(new URL(PUBLIC_SITE_URL).hostname)
  })

  it('declares no reviews or ratings in structured data', () => {
    expect(indexHtml).not.toMatch(/aggregateRating|"review"/)
  })
})
