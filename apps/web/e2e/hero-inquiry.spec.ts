import type { Page } from '@playwright/test'
import { WHATSAPP_NUMBER } from '@/data/contact'
import { dictionaries, LOCALES } from '@/data/dictionaries'
import { SECTION_IDS } from '@/data/sectionIds'
import { expect, test } from './fixtures'

const homePaths = { es: '/', en: '/en/' } as const

/** Records any request that leaves for WhatsApp; the form must never make one by itself. */
function trackWhatsAppRequests(page: Page) {
  const requests: string[] = []
  page.on('request', (request) => {
    if (new URL(request.url()).hostname.endsWith('wa.me')) requests.push(request.url())
  })
  return requests
}

for (const locale of LOCALES) {
  const { inquiry } = dictionaries[locale]
  const send = `${inquiry.send} ${inquiry.newTabHint}`

  const openForm = async (page: Page) => {
    await page.goto(homePaths[locale])
    await page
      .locator(`#${SECTION_IDS.home}`)
      .getByRole('button', { name: inquiry.openLabel })
      .click()
    const dialog = page.getByRole('dialog', { name: inquiry.title })
    await expect(dialog).toHaveCSS('opacity', '1')
    return dialog
  }

  const finalMessage = async (page: Page) => {
    const link = page.getByRole('link', { name: send })
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    const url = new URL((await link.getAttribute('href'))!)
    expect(url.origin + url.pathname).toBe(`https://wa.me/${WHATSAPP_NUMBER}`)
    return url.searchParams.get('text')!
  }

  for (const colorScheme of ['light', 'dark'] as const) {
    test.describe(`${locale} guided inquiry, ${colorScheme} theme`, () => {
      test.use({ colorScheme })

      test('completes a full path with no WCAG violations on any step', async ({
        page,
        makeAxeBuilder,
      }) => {
        const requests = trackWhatsAppRequests(page)
        const dialog = await openForm(page)
        const need = inquiry.needs[0]!
        const click = (name: string) => dialog.getByRole('button', { name, exact: true }).click()
        const check = async () => {
          const results = await makeAxeBuilder().analyze()
          expect(results.violations).toEqual([])
        }

        await check()
        await click(need.label)
        await click(inquiry.continue)
        await expect(dialog.getByRole('alert')).toHaveText(inquiry.detailsError)
        await check()
        await dialog.getByRole('checkbox', { name: need.details[0]!.label }).check()
        await click(inquiry.continue)
        await check()
        await click(inquiry.sizes[1]!.label)
        await check()
        await click(inquiry.timelines[0]!.label)
        await dialog.getByLabel(inquiry.nameLabel).fill('Ana')
        await check()

        const message = await finalMessage(page)
        expect(message).toContain('Ana')
        expect(message).toContain(`${need.label} (${need.details[0]!.label})`)
        expect(message).toContain(inquiry.sizes[1]!.label)
        expect(message).toContain(inquiry.timelines[0]!.label)
        expect(requests).toEqual([])
      })
    })
  }

  test.describe(`${locale} guided inquiry`, () => {
    test('skips the details step for unsure, and goes back past it', async ({ page }) => {
      const requests = trackWhatsAppRequests(page)
      const dialog = await openForm(page)
      const unsure = inquiry.needs.at(-1)!
      const click = (name: string) => dialog.getByRole('button', { name, exact: true }).click()
      const heading = (name: string) => dialog.getByRole('heading', { name })

      await click(unsure.label)
      await expect(heading(inquiry.sizeQuestion)).toBeFocused()
      await click(inquiry.back)
      await expect(heading(inquiry.needQuestion)).toBeFocused()
      await click(unsure.label)
      await click(inquiry.sizes[0]!.label)
      await click(inquiry.timelines[2]!.label)

      expect(await finalMessage(page)).toContain(unsure.label)
      expect(requests).toEqual([])
    })

    test('keeps the answers after switching language', async ({ page, isMobile }) => {
      const otherLocale = locale === 'es' ? 'en' : 'es'
      const other = dictionaries[otherLocale]
      const { uiLabels } = dictionaries[locale]
      const dialog = await openForm(page)
      await dialog.getByRole('button', { name: inquiry.needs.at(-1)!.label }).click()
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()

      if (isMobile) await page.getByRole('button', { name: uiLabels.openMenu }).click()
      await page
        .getByRole('button', { name: `${uiLabels.language} ${locale.toUpperCase()}` })
        .click()
      await page.getByRole('menuitemradio', { name: uiLabels.languageNames[otherLocale] }).click()

      await page.getByRole('button', { name: other.inquiry.openLabel }).click()
      await expect(page.getByRole('heading', { name: other.inquiry.sizeQuestion })).toBeVisible()
    })

    test('closes with Escape and returns focus to the hero button', async ({ page }) => {
      const dialog = await openForm(page)
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(page.getByRole('button', { name: inquiry.openLabel })).toBeFocused()
    })
  })
}
