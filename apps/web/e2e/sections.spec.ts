import { dictionaries, LOCALES } from '@/data/dictionaries'
import { SECTION_IDS } from '@/data/sectionIds'
import { expect, test } from './fixtures'

const homePaths = { es: '/', en: '/en/' } as const

for (const locale of LOCALES) {
  const { faq, footerNavigation, inquiry, process, services, site, useCases } = dictionaries[locale]
  const faqLink = footerNavigation.find((link) => link.href === `#${SECTION_IDS.faq}`)!

  for (const colorScheme of ['light', 'dark'] as const) {
    test.describe(`${locale} home sections, ${colorScheme} theme`, () => {
      test.use({ colorScheme })

      test.beforeEach(async ({ page }) => {
        await page.goto(homePaths[locale])
      })

      test('shows every section with its content', async ({ page }) => {
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
        await expect(page.locator(`#${SECTION_IDS.services} article`)).toHaveCount(4)
        await expect(page.locator(`#${SECTION_IDS.process} ol > li`)).toHaveCount(
          process.steps.length,
        )
        await expect(page.locator(`#${SECTION_IDS.useCases} article`)).toHaveCount(
          useCases.items.length,
        )
        await expect(page.getByText(useCases.note)).toBeAttached()
        await expect(page.locator(`#${SECTION_IDS.about} ul > li`)).toHaveCount(4)
        await expect(page.locator(`#${SECTION_IDS.faq} h3`)).toHaveCount(faq.items.length)
      })

      test('hero calls to action open the form and scroll to services', async ({ page }) => {
        const hero = page.locator(`#${SECTION_IDS.home}`)
        await hero.getByRole('button', { name: inquiry.openLabel }).click()
        await expect(page.getByRole('dialog', { name: inquiry.title })).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(page.getByRole('dialog')).toBeHidden()

        await hero.getByRole('link', { name: site.secondaryCta.label }).click()
        await expect(page.locator(site.secondaryCta.href)).toBeInViewport()
        await expect(page.getByRole('link', { name: services.cta.label })).toBeVisible()
      })

      test('the examples switch with a click and with the keyboard', async ({
        page,
        makeAxeBuilder,
      }) => {
        const section = page.locator(`#${SECTION_IDS.useCases}`)
        const [first, second, third] = useCases.items
        await expect(section.getByRole('tabpanel')).toHaveCount(1)
        await expect(section.getByText(first!.solution)).toBeVisible()

        await section.getByRole('tab', { name: third!.title }).click()
        await expect(section.getByRole('tab', { name: third!.title })).toHaveAttribute(
          'aria-selected',
          'true',
        )
        await expect(section.getByText(third!.solution)).toBeVisible()
        await expect(section.getByText(first!.solution)).toBeHidden()

        await page.keyboard.press('ArrowLeft')
        await expect(section.getByRole('tab', { name: second!.title })).toBeFocused()
        await expect(section.getByText(second!.solution)).toBeVisible()
        await expect(section.getByText(third!.solution)).toBeHidden()

        const results = await makeAxeBuilder().include(`#${SECTION_IDS.useCases}`).analyze()
        expect(results.violations).toEqual([])
      })

      test('the footer links to the FAQ, whose accordion works with the keyboard', async ({
        page,
      }) => {
        await page
          .getByRole('contentinfo')
          .getByRole('link', { name: faqLink.label, exact: true })
          .click()
        await expect(page.locator(faqLink.href)).toBeInViewport()

        const first = page.getByRole('button', { name: faq.items[0]!.question })
        await first.focus()
        await page.keyboard.press('Enter')
        await expect(first).toHaveAttribute('aria-expanded', 'true')
        await expect(page.getByText(faq.items[0]!.answer)).toBeVisible()
      })

      test('has no WCAG 2.2 AA violations, with the FAQ expanded', async ({
        page,
        makeAxeBuilder,
      }) => {
        await page.getByRole('button', { name: faq.items[0]!.question }).click()
        const results = await makeAxeBuilder().analyze()
        expect(results.violations).toEqual([])
      })
    })
  }
}

test.describe('process steps', () => {
  for (const width of [390, 1280]) {
    test(`center each step number over its card at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      const steps = page.locator(`#${SECTION_IDS.process} ol > li`)
      await steps.first().scrollIntoViewIfNeeded()

      for (const step of await steps.all()) {
        await step.scrollIntoViewIfNeeded()
        const number = await step.locator('[aria-hidden="true"] > span').first().boundingBox()
        const card = await step.locator(':scope > div').last().boundingBox()
        const center = (box: { x: number; width: number }) => box.x + box.width / 2
        expect(Math.abs(center(number!) - center(card!))).toBeLessThanOrEqual(1)
      }
    })
  }
})

test.describe('responsive layout', () => {
  for (const width of [360, 768, 1280, 1920]) {
    test(`has no horizontal scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow).toBeLessThanOrEqual(0)
    })
  }
})
