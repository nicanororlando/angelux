import { PUBLIC_SITE_URL } from '@/config/site'
import { dictionaries, LOCALE_TAGS, LOCALES } from '@/data/dictionaries'
import { expect, test } from './fixtures'

const homePaths = { es: '/', en: '/en/' } as const

test.describe('static head', () => {
  test.skip(({ isMobile }) => isMobile, 'The served HTML does not depend on the viewport')

  test('ships Open Graph, Twitter and JSON-LD tags before any JavaScript runs', async ({
    request,
  }) => {
    const html = await (await request.get('/')).text()
    const { seo } = dictionaries.es

    expect(html).toContain(`<title data-seo-default>${seo.home.title}</title>`)
    expect(html).toContain(`property="og:title"`)
    expect(html).toContain(`property="og:image" content="${PUBLIC_SITE_URL}/og-image.png"`)
    expect(html).toContain(`property="og:url" content="${PUBLIC_SITE_URL}/"`)
    expect(html).toContain('property="og:type" content="website"')
    expect(html).toContain('name="twitter:card" content="summary_large_image"')
    expect(html).toContain('rel="apple-touch-icon"')
    expect(html).not.toContain('{{SITE_URL}}')

    const jsonLd = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1]
    const graph = JSON.parse(jsonLd ?? '{}')['@graph'] as { '@type': string; url: string }[]
    expect(graph.map((node) => node['@type'])).toEqual(['Organization', 'WebSite'])
    expect(graph.every((node) => node.url === `${PUBLIC_SITE_URL}/`)).toBe(true)
  })

  test('serves robots.txt and sitemap.xml pointing at the public site', async ({ request }) => {
    const robots = await request.get('/robots.txt')
    expect(robots.status()).toBe(200)
    expect(await robots.text()).toContain(`Sitemap: ${PUBLIC_SITE_URL}/sitemap.xml`)

    const sitemap = await request.get('/sitemap.xml')
    expect(sitemap.status()).toBe(200)
    const xml = await sitemap.text()
    for (const locale of LOCALES) {
      expect(xml).toContain(`<loc>${PUBLIC_SITE_URL}${homePaths[locale]}</loc>`)
    }
  })

  test('serves the Open Graph image and the touch icon as images', async ({ request }) => {
    const html = await (await request.get('/')).text()
    const ogImage = /property="og:image" content="([^"]+)"/.exec(html)?.[1] ?? ''

    // The tag points at the public origin; the same file is served by the preview server.
    for (const path of [new URL(ogImage).pathname, '/apple-touch-icon.png']) {
      const response = await request.get(path)
      expect(response.status(), path).toBe(200)
      expect(response.headers()['content-type'], path).toBe('image/png')
    }
  })
})

for (const locale of LOCALES) {
  test(`${locale} home sets its own head tags`, async ({ page }) => {
    const { seo } = dictionaries[locale]
    await page.goto(homePaths[locale])

    await expect(page).toHaveTitle(seo.home.title)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      seo.home.description,
    )
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `${PUBLIC_SITE_URL}${homePaths[locale]}`,
    )
    for (const other of LOCALES) {
      await expect(
        page.locator(`link[rel="alternate"][hreflang="${LOCALE_TAGS[other]}"]`),
      ).toHaveAttribute('href', `${PUBLIC_SITE_URL}${homePaths[other]}`)
    }
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
      'href',
      `${PUBLIC_SITE_URL}${homePaths.es}`,
    )
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
      'content',
      seo.ogLocale,
    )
    await expect(page.locator('meta[name="description"]')).toHaveCount(1)
  })

  test(`${locale} unknown path renders the not-found page without indexing`, async ({ page }) => {
    await page.goto(`${homePaths[locale]}no-such-page`)

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      dictionaries[locale].notFound.title,
    )
    await expect(page).toHaveTitle(dictionaries[locale].seo.notFound.title)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
  })
}
