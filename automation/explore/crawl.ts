// Scripted fallback for the nightly exploratory run (ai-explore.yml): crawls same-origin links from
// the home page and reports console errors, failed requests and axe violations as JSON findings.
// Usage: TARGET_ENV=n2a node explore/crawl.ts > explore-findings.json
import AxeBuilder from '@axe-core/playwright'
import { chromium, request } from 'playwright'
import { resolveEnv } from '../config/environments.ts'

const env = resolveEnv()
if (env.name === 'prod') throw new Error('The exploratory run never targets prod')

const MAX_PAGES = 15
const header = process.env.EDGE_ACCESS_HEADER
const token = process.env.EDGE_ACCESS_TOKEN

// Same bypass-cookie flow as fixtures/test.ts: the secret is only sent to the env origin.
const api = await request.newContext()
if (header && token) {
  await api.get(env.web, {
    headers: { [header]: token, 'x-vercel-set-bypass-cookie': 'true' },
    maxRedirects: 0,
  })
}
const storageState = await api.storageState()
await api.dispose()

const browser = await chromium.launch()
// Reduced motion shows every section in its final state, so axe never measures text mid-reveal.
const context = await browser.newContext({ storageState, reducedMotion: 'reduce' })
const findings: { title: string; body: string }[] = []
const origin = new URL(env.web).origin
const queue = [`${origin}/`]
const seen = new Set<string>()

while (queue.length && seen.size < MAX_PAGES) {
  const url = queue.shift() as string
  if (seen.has(url)) continue
  seen.add(url)
  const page = await context.newPage()
  const problems: string[] = []
  page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`))
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`))
  page.on('requestfailed', (r) => problems.push(`request failed: ${r.url()}`))
  const response = await page.goto(url, { waitUntil: 'networkidle' })
  if (!response || response.status() >= 400) problems.push(`status ${response?.status()}`)
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  for (const v of violations) problems.push(`axe ${v.id}: ${v.help}`)
  const links = await page.$$eval('a[href]', (as) => as.map((a) => (a as HTMLAnchorElement).href))
  for (const link of links) {
    const next = new URL(link)
    next.hash = ''
    if (next.origin === origin) queue.push(next.href)
  }
  if (problems.length) {
    findings.push({
      title: `[ai-explore] ${new URL(url).pathname}: ${problems[0].slice(0, 80)}`,
      body: `Found on ${env.name} (${url}):\n\n${problems.map((p) => `- ${p}`).join('\n')}`,
    })
  }
  await page.close()
}

await browser.close()
console.log(JSON.stringify(findings, null, 2))
