import { dictionaries, LOCALES } from '@/data/dictionaries'
import { expect, test } from './fixtures'

// Core Web Vitals budget (`.agent-os/playbooks/testing.md`), measured on the production build.
const LCP_BUDGET_MS = 2500
const CLS_BUDGET = 0.1
const MOBILE_CPU_SLOWDOWN = 4

const homePaths = { es: '/', en: '/en/' } as const

type Vitals = { lcp: number; cls: number }

declare global {
  interface Window {
    __vitals: Vitals
  }
}

for (const locale of LOCALES) {
  test.describe(`${locale} home page performance`, () => {
    test.beforeEach(async ({ page, context, isMobile }) => {
      if (isMobile) {
        const cdp = await context.newCDPSession(page)
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: MOBILE_CPU_SLOWDOWN })
      }
      // Buffered observers, registered before the page runs, accumulate the metrics.
      await page.addInitScript(() => {
        window.__vitals = { lcp: 0, cls: 0 }
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) window.__vitals.lcp = entry.startTime
        }).observe({ type: 'largest-contentful-paint', buffered: true })
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as unknown as {
            value: number
            hadRecentInput: boolean
          }[]) {
            if (!entry.hadRecentInput) window.__vitals.cls += entry.value
          }
        }).observe({ type: 'layout-shift', buffered: true })
      })
    })

    test('stays within the LCP and CLS budget', async ({ page }) => {
      await page.goto(homePaths[locale])
      await expect(
        page.getByRole('heading', { level: 1, name: dictionaries[locale].site.message }),
      ).toBeVisible()

      // The page is settled once an LCP candidate exists, fonts are applied, and two frames have painted.
      await page.waitForFunction(() => window.__vitals.lcp > 0)
      const vitals = await page.evaluate(async () => {
        await document.fonts.ready
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        return window.__vitals
      })

      expect(vitals.lcp, 'LCP (ms)').toBeLessThan(LCP_BUDGET_MS)
      expect(vitals.cls, 'CLS').toBeLessThan(CLS_BUDGET)
    })
  })
}

test('loads fonts and every other resource from the site itself', async ({ page, baseURL }) => {
  const origins = new Set<string>()
  page.on('request', (request) => origins.add(new URL(request.url()).origin))

  await page.goto(homePaths.es)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.evaluate(() => document.fonts.ready)

  expect([...origins]).toEqual([baseURL])
  expect(await page.evaluate(() => document.fonts.check('1em Geist'))).toBe(true)
  expect(await page.evaluate(() => document.fonts.check('1em "Geist Mono"'))).toBe(true)
})
