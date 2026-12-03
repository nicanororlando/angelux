import { dictionaries } from '@/data/dictionaries'
import { SECTION_IDS } from '@/data/sectionIds'
import { expect, test } from './fixtures'

const { sectionIntros } = dictionaries.es

const headingNames = [
  sectionIntros.services.title,
  sectionIntros[SECTION_IDS.process].title,
  sectionIntros[SECTION_IDS.useCases].title,
  sectionIntros.about.title,
  sectionIntros.faq.title,
  sectionIntros.contact.title,
]

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('shows every section heading right after load', async ({ page }) => {
    await page.goto('/')
    for (const name of headingNames) {
      await expect(page.getByRole('heading', { level: 2, name })).toHaveCSS('opacity', '1')
    }
    await expect(page.locator('[data-revealed]')).toHaveCount(0)
  })
})

test.describe('motion allowed', () => {
  test('reveals every section when scrolling to the bottom, without layout shift', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __cls: number }
      w.__cls = 0
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as {
          value: number
          hadRecentInput: boolean
        }[]) {
          if (!entry.hadRecentInput) w.__cls += entry.value
        }
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await page.goto('/')

    for (const name of headingNames) {
      const heading = page.getByRole('heading', { level: 2, name })
      await heading.scrollIntoViewIfNeeded()
      await expect(heading).toHaveCSS('opacity', '1')
    }

    for (const block of await page.locator('[data-revealed]').all()) {
      if (await block.isVisible()) await block.scrollIntoViewIfNeeded()
    }
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await expect(page.locator('[data-revealed="false"]:visible')).toHaveCount(0)

    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls)
    expect(cls).toBeLessThan(0.1)
  })
})
