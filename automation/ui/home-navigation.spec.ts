// spec: specs/home.md
// seed: seed.spec.ts
import { expect, test } from '../fixtures/test.ts'

test.describe('Home page', () => {
  test(
    'Desktop navigation scrolls to a section',
    { tag: ['@regression', '@readonly'] },
    async ({ page, isMobile }) => {
      test.skip(isMobile, 'The desktop navigation is hidden on small screens')
      await page.goto('/')

      const link = page
        .getByRole('banner')
        .getByRole('navigation', { name: 'Principal' })
        .getByRole('link')
        .first()
      const anchor = await link.getAttribute('href')
      expect(anchor).toMatch(/#.+/)
      await link.click()

      await expect(page).toHaveURL(new RegExp(`${anchor}$`))
      await expect(page.locator(anchor as string)).toBeInViewport()
    },
  )
})
