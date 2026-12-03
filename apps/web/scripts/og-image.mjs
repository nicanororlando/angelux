// Renders the link-preview image and the iOS home-screen icon into public/.
// Run by hand when the brand changes: `node scripts/og-image.mjs` (needs `npx playwright install chromium`).
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { colors, tokens } from '../src/styles/tokens.ts'

const htmlUrl = new URL('./og-image.html', import.meta.url).href
const publicDir = fileURLToPath(new URL('../public/', import.meta.url))

const cssVariables = [
  ...Object.entries(colors.light).map(([name, value]) => `--color-${name}: ${value};`),
  `--font-sans: ${tokens.font.sans};`,
  `--radius-panel: ${tokens.radius.panel};`,
].join(' ')

// Same self-hosted file the site ships, so the image matches the page typography.
const geistFile = new URL(
  '../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2',
  import.meta.url,
).href
const fontFace = `@font-face { font-family: 'Geist'; font-weight: 100 900; src: url('${geistFile}') format('woff2-variations'); }`

const targets = [
  { variant: 'og', file: 'og-image.png', width: 1200, height: 630 },
  { variant: 'icon', file: 'apple-touch-icon.png', width: 180, height: 180 },
]

const browser = await chromium.launch()
try {
  for (const { variant, file, width, height } of targets) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
    await page.goto(htmlUrl)
    await page.addStyleTag({ content: `${fontFace} :root { ${cssVariables} }` })
    await page.evaluate((name) => {
      document.body.dataset.variant = name
    }, variant)
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: `${publicDir}${file}`, clip: { x: 0, y: 0, width, height } })
    await page.close()
  }
} finally {
  await browser.close()
}
