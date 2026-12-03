// spec: specs/home.md
// seed: seed.spec.ts
import { expect, test } from '../fixtures/test.ts'

test.describe('home sections', () => {
  test(
    'the examples switch with a click and with the arrow keys',
    { tag: ['@regression', '@readonly'] },
    async ({ page }) => {
      await page.goto('/')
      const examples = page.locator('#use-cases')
      const tabs = examples.getByRole('tab')
      await expect(tabs).toHaveCount(6)
      await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
      await expect(examples.getByRole('tabpanel')).toHaveCount(1)

      const third = tabs.nth(2)
      const thirdTitle = (await third.textContent())!.replace(/^\d+/, '')
      await third.click()
      await expect(third).toHaveAttribute('aria-selected', 'true')
      await expect(examples.getByRole('tabpanel', { name: thirdTitle })).toBeVisible()

      await page.keyboard.press('ArrowLeft')
      await expect(tabs.nth(1)).toBeFocused()
      await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
      await expect(examples.getByRole('tabpanel')).toHaveCount(1)
    },
  )

  test(
    'each process step shows its number centered over its card',
    { tag: ['@regression', '@readonly'] },
    async ({ page }) => {
      await page.goto('/')
      const steps = page.locator('#how-we-work ol > li')
      await expect(steps).toHaveCount(4)

      for (const [index, step] of (await steps.all()).entries()) {
        await step.scrollIntoViewIfNeeded()
        const number = step.locator('[aria-hidden="true"] > span').first()
        await expect(number).toHaveText(String(index + 1))
        const numberBox = (await number.boundingBox())!
        const cardBox = (await step.locator(':scope > div').last().boundingBox())!
        const center = (box: { x: number; width: number }) => box.x + box.width / 2
        expect(Math.abs(center(numberBox) - center(cardBox))).toBeLessThanOrEqual(1)
      }
    },
  )
})
