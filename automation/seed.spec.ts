// Seed for the Playwright Test Agents (planner, generator, healer).
// Product context for planning: ../.agent-os/product/mission-lite.md
// Generated specs must import from fixtures/test.ts, carry tags and pass `npm run lint`.
import { expect, test } from './fixtures/test.ts'

test.describe('seed', () => {
  test('home page is reachable', { tag: ['@smoke', '@readonly'] }, async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })
})
