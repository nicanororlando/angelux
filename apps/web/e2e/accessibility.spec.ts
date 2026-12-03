import { homePath } from '@/app/locale/paths'
import { dictionaries, LOCALES } from '@/data/dictionaries'
import { expect, test } from './fixtures'

const { uiLabels } = dictionaries.es

// Every public page in both locales, including the not-found page.
const PUBLIC_PATHS = LOCALES.flatMap((locale) => [homePath(locale), `${homePath(locale)}no-existe`])

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    test.beforeEach(async ({ page }) => {
      await page.goto('/')
      const isDark = await page.locator('html').evaluate((html) => html.classList.contains('dark'))
      expect(isDark).toBe(colorScheme === 'dark')
    })

    // Unlike jsdom, a real browser lets axe check color contrast and rendered layout.
    // Reduced motion keeps every section in its final, fully visible state, so axe measures
    // the contrast of content that would otherwise still be waiting for its reveal.
    for (const path of PUBLIC_PATHS) {
      test(`${path} has no WCAG 2.2 AA violations`, async ({ page, makeAxeBuilder }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.goto(path)
        await expect(page.getByRole('main')).toBeVisible()

        const results = await makeAxeBuilder().analyze()

        expect(results.violations).toEqual([])
      })
    }

    test('open mobile menu has no WCAG 2.2 AA violations', async ({
      page,
      isMobile,
      makeAxeBuilder,
    }) => {
      test.skip(!isMobile, 'The mobile menu is only shown on small screens')

      await page.getByRole('button', { name: uiLabels.openMenu }).click()
      const dialog = page.getByRole('dialog', { name: uiLabels.mobileMenu })
      // Wait for the slide-in animation to finish so contrast is measured on the final state.
      await expect(dialog).toHaveCSS('transform', 'none')

      const results = await makeAxeBuilder().analyze()

      expect(results.violations).toEqual([])
    })
  })
}

test('the theme toggle switches to dark and persists across reloads', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'The header toggle is shown from the lg breakpoint')

  await page.goto('/')
  const toggle = page.getByRole('button', { name: uiLabels.darkTheme })
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')

  await toggle.click()
  await expect(page.locator('html')).toHaveClass(/dark/)

  await page.reload()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await expect(page.getByRole('button', { name: uiLabels.darkTheme })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})
