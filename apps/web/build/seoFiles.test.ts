import { describe, expect, it } from 'vitest'
import {
  buildRobotsTxt,
  buildSitemapXml,
  injectSiteUrl,
  seoFileContents,
  SITE_URL_PLACEHOLDER,
  type SitemapPage,
} from './seoFiles.ts'

const siteUrl = 'https://example.test'
const hreflang = { es: 'es-AR', en: 'en' } as const
const pages: readonly SitemapPage[] = [
  { es: '/', en: '/en/' },
  { es: '/privacidad', en: '/en/privacy' },
]

describe('buildRobotsTxt', () => {
  it('allows everything and points at the sitemap of the site', () => {
    expect(buildRobotsTxt(siteUrl)).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://example.test/sitemap.xml\n',
    )
  })
})

describe('buildSitemapXml', () => {
  const xml = buildSitemapXml(siteUrl, pages, hreflang)

  it('declares the sitemap and xhtml namespaces', () => {
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"')
    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"')
  })

  it('lists one absolute url per page and locale', () => {
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
    expect(locs).toEqual([
      'https://example.test/',
      'https://example.test/en/',
      'https://example.test/privacidad',
      'https://example.test/en/privacy',
    ])
  })

  it('adds every language alternate and x-default to each url', () => {
    const block = xml
      .split('<url>')
      .find((chunk) => chunk.includes('<loc>https://example.test/en/</loc>'))
    expect(block).toContain('rel="alternate" hreflang="es-AR" href="https://example.test/"')
    expect(block).toContain('rel="alternate" hreflang="en" href="https://example.test/en/"')
    expect(block).toContain('rel="alternate" hreflang="x-default" href="https://example.test/"')
  })

  it('escapes characters that are special in xml', () => {
    const tricky = buildSitemapXml(siteUrl, [{ es: '/a?b=1&c=2', en: '/en/' }], hreflang)
    expect(tricky).toContain('/a?b=1&amp;c=2')
    expect(tricky).not.toContain('b=1&c=2')
  })
})

describe('injectSiteUrl', () => {
  it('replaces every placeholder with the site url', () => {
    const html = `<meta content="${SITE_URL_PLACEHOLDER}/og-image.png" /><a href="${SITE_URL_PLACEHOLDER}/">x</a>`
    expect(injectSiteUrl(html, siteUrl)).toBe(
      '<meta content="https://example.test/og-image.png" /><a href="https://example.test/">x</a>',
    )
  })

  it('leaves html without placeholders untouched', () => {
    expect(injectSiteUrl('<p>hi</p>', siteUrl)).toBe('<p>hi</p>')
  })
})

describe('seoFileContents', () => {
  it('serves robots.txt as text and sitemap.xml as xml for the public origin', () => {
    const files = seoFileContents()

    expect(files['/robots.txt'].type).toBe('text/plain')
    expect(files['/robots.txt'].source).toMatch(/^Sitemap: https:\/\/.+\/sitemap\.xml$/m)
    expect(files['/sitemap.xml'].type).toBe('application/xml')
    expect(files['/sitemap.xml'].source).toContain('<urlset')
  })
})
