// spec: specs/home.md
// seed: seed.spec.ts
import { expect, test } from '../fixtures/test.ts'

test.describe('Home page', () => {
  test('Document metadata', { tag: ['@regression', '@readonly'] }, async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveTitle(/.+/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  })
})
