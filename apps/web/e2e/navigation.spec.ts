import { dictionaries, LOCALE_TAGS, LOCALES } from '@/data/dictionaries'
import { expect, test } from './fixtures'

const homePaths = { es: '/', en: '/en/' } as const

for (const locale of LOCALES) {
  const { navigation, site, uiLabels } = dictionaries[locale]
  const home = homePaths[locale]
  const [firstNavItem] = navigation
  const target = `${home}${firstNavItem.href}`

  test.describe(`${locale} home page`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(home)
    })

    test('shows the brand title, the main message, and the page language', async ({ page }) => {
      await expect(page).toHaveTitle(new RegExp(site.name))
      await expect(page.getByRole('heading', { level: 1, name: site.message })).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('lang', LOCALE_TAGS[locale])
    })

    test('desktop navigation scrolls to the selected section', async ({ page, isMobile }) => {
      test.skip(isMobile, 'The desktop navigation is hidden on small screens')

      const nav = page.getByRole('banner').getByRole('navigation', {
        name: uiLabels.mainNavigation,
      })
      await nav.getByRole('link', { name: firstNavItem.label }).click()

      await expect(page).toHaveURL(new RegExp(`${target}$`))
      await expect(page.locator(firstNavItem.href)).toBeInViewport()
    })

    test('mobile menu closes after navigating and scrolls to the section', async ({
      page,
      isMobile,
    }) => {
      test.skip(!isMobile, 'The mobile menu is only shown on small screens')

      const menuButton = page.getByRole('button', { name: uiLabels.openMenu })
      await menuButton.click()
      const dialog = page.getByRole('dialog', { name: uiLabels.mobileMenu })
      await expect(dialog).toBeVisible()

      await dialog.getByRole('link', { name: firstNavItem.label }).click()

      await expect(dialog).toBeHidden()
      await expect(menuButton).toHaveAttribute('aria-expanded', 'false')
      await expect(page).toHaveURL(new RegExp(`${target}$`))
      await expect(page.locator(firstNavItem.href)).toBeInViewport()
    })

    test('skip link is the first tab stop and moves focus to the main content', async ({
      page,
    }) => {
      await page.keyboard.press('Tab')
      await expect(page.getByRole('link', { name: uiLabels.skipToContent })).toBeFocused()

      await page.keyboard.press('Enter')
      await expect(page.getByRole('main')).toBeFocused()
    })
  })
}

test('switching to English keeps the section anchor', async ({ page, isMobile }) => {
  const { es, en } = dictionaries
  await page.goto(`/${es.navigation[0].href}`)

  if (isMobile) {
    await page.getByRole('button', { name: es.uiLabels.openMenu }).click()
  }
  await page.getByRole('button', { name: `${es.uiLabels.language} ES` }).click()
  await page.getByRole('menuitemradio', { name: es.uiLabels.languageNames.en }).click()

  await expect(page).toHaveURL(new RegExp(`/en/${es.navigation[0].href}$`))
  await expect(page.getByRole('heading', { level: 1, name: en.site.message })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', LOCALE_TAGS.en)
})

test('unknown paths show the not-found page with a link home', async ({ page }) => {
  const { notFound } = dictionaries.en
  await page.goto('/en/missing')

  await expect(page.getByRole('heading', { level: 1, name: notFound.title })).toBeVisible()
  await page.getByRole('link', { name: notFound.homeLink }).click()
  await expect(page).toHaveURL(/\/en\/$/)
})
