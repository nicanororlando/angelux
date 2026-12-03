import { expect, test } from '../fixtures/test.ts'

test.describe('home', () => {
  test(
    'loads with one h1, a banner and the navigation',
    { tag: ['@smoke', '@readonly'] },
    async ({ page, isMobile }) => {
      const response = await page.goto('/')
      expect(response?.status()).toBe(200)

      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      const banner = page.getByRole('banner')
      await expect(banner).toBeVisible()
      if (isMobile) {
        await expect(banner.getByRole('button', { name: /men[uú]/i })).toBeVisible()
      } else {
        await expect(banner.getByRole('navigation', { name: 'Principal' })).toBeVisible()
      }
    },
  )

  test(
    'has no axe violations (WCAG 2.2 AA)',
    { tag: ['@smoke', '@readonly'] },
    async ({ page, makeAxeBuilder }) => {
      // Reduced motion shows every section in its final state, so axe never measures text mid-reveal.
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const { violations } = await makeAxeBuilder().analyze()
      expect(violations).toEqual([])
    },
  )
})
