// spec: specs/home.md
// seed: seed.spec.ts
import { expect, test } from '../fixtures/test.ts'

test.describe('Home page', () => {
  test('Document metadata', { tag: ['@regression', '@readonly'] }, async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveTitle(/.+/)
    await expect(page.locator('html')).toHaveAttribute('lang', /^es/)
  })

  // Canonical and Open Graph URLs always name prod (the same build is promoted), so the
  // files themselves are checked on the environment under test.
  test(
    'Search and link-preview metadata',
    { tag: ['@smoke', '@regression', '@readonly'] },
    async ({ page }) => {
      await page.goto('/')

      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        /^https:\/\/[^/]+\/$/,
      )
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        /^https:\/\/[^/]+\/og-image\.png$/,
      )

      for (const [path, type] of [
        ['/og-image.png', /image\/png/],
        ['/robots.txt', /text\/plain/],
        ['/sitemap.xml', /xml/],
      ] as const) {
        const response = await page.request.get(path)
        expect(response.status(), path).toBe(200)
        expect(response.headers()['content-type'], path).toMatch(type)
      }
    },
  )
})
