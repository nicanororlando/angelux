import type { Plugin } from 'vite'
import { HREFLANG, PUBLIC_SITE_URL, SITEMAP_PAGES } from '../src/config/site.ts'

type LocaleKey = keyof typeof HREFLANG
export type SitemapPage = Record<LocaleKey, string>

/** Token in `index.html` that stands for the public origin. */
export const SITE_URL_PLACEHOLDER = '{{SITE_URL}}'

const escapeXml = (text: string) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

export function buildRobotsTxt(siteUrl: string) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
}

export function buildSitemapXml(
  siteUrl: string,
  pages: readonly SitemapPage[],
  hreflang: Record<LocaleKey, string>,
) {
  const locales = Object.keys(hreflang) as LocaleKey[]
  const defaultLocale = locales[0]!
  const urlOf = (path: string) => escapeXml(`${siteUrl}${path}`)

  const entries = pages.flatMap((page) => {
    const alternates = [
      ...locales.map(
        (locale) =>
          `    <xhtml:link rel="alternate" hreflang="${hreflang[locale]}" href="${urlOf(page[locale])}" />`,
      ),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${urlOf(page[defaultLocale])}" />`,
    ].join('\n')
    return locales.map(
      (locale) => `  <url>\n    <loc>${urlOf(page[locale])}</loc>\n${alternates}\n  </url>`,
    )
  })

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n')
}

export function injectSiteUrl(html: string, siteUrl: string) {
  return html.replaceAll(SITE_URL_PLACEHOLDER, siteUrl)
}

// Emits robots.txt and sitemap.xml, and writes the public origin into index.html, so the domain lives only in src/config/site.ts.
export function seoFiles(): Plugin {
  return {
    name: 'angelux:seo-files',
    transformIndexHtml: (html) => injectSiteUrl(html, PUBLIC_SITE_URL),
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: buildRobotsTxt(PUBLIC_SITE_URL),
      })
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: buildSitemapXml(PUBLIC_SITE_URL, SITEMAP_PAGES, HREFLANG),
      })
    },
  }
}
