import AxeBuilder from '@axe-core/playwright'
import { expect, test as base } from '@playwright/test'

// WCAG 2.2 AA is the accessibility target.
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

type Fixtures = {
  makeAxeBuilder: () => AxeBuilder
}

export const test = base.extend<Fixtures>({
  makeAxeBuilder: async ({ page }, provide) => {
    await provide(() => new AxeBuilder({ page }).withTags(WCAG_TAGS))
  },
  // Fails any test whose page throws an uncaught error or logs a console error.
  page: async ({ page }, provide) => {
    const problems: string[] = []
    page.on('pageerror', (error) => problems.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text())
    })
    await provide(page)
    expect(problems, 'errors in the page').toEqual([])
  },
})

export { expect }
