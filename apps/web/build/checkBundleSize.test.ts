import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkBundleSize, measureInitialAssets } from './checkBundleSize.ts'

let dist: string

const gzipped = (text: string) => gzipSync(Buffer.from(text), { level: 9 }).length
const noise = (length: number) =>
  Array.from({ length }, (_, i) => String.fromCharCode(33 + ((i * 7919) % 90))).join('')

function writeDist(html: string, files: Record<string, string>) {
  mkdirSync(join(dist, 'assets'), { recursive: true })
  writeFileSync(join(dist, 'index.html'), html)
  for (const [name, content] of Object.entries(files)) writeFileSync(join(dist, name), content)
}

beforeEach(() => {
  dist = mkdtempSync(join(tmpdir(), 'angelux-dist-'))
})

afterEach(() => {
  rmSync(dist, { recursive: true, force: true })
})

const html = `<!doctype html><html><head>
  <link rel="preload" href="/assets/geist.woff2" as="font" type="font/woff2" crossorigin />
  <script type="module" crossorigin src="/assets/index-abc.js"></script>
  <link rel="modulepreload" crossorigin href="/assets/vendor-abc.js" />
  <link rel="stylesheet" crossorigin href="/assets/index-abc.css" />
</head><body></body></html>`

describe('measureInitialAssets', () => {
  it('sums the gzipped scripts and styles that index.html loads', () => {
    const entry = noise(4000)
    const vendor = noise(3000)
    const css = noise(2000)
    writeDist(html, {
      'assets/index-abc.js': entry,
      'assets/vendor-abc.js': vendor,
      'assets/index-abc.css': css,
      'assets/geist.woff2': noise(5000),
      'assets/lazy-xyz.js': noise(9000),
    })

    expect(measureInitialAssets(dist)).toEqual({
      js: gzipped(entry) + gzipped(vendor),
      css: gzipped(css),
    })
  })

  it('ignores lazy chunks that index.html does not reference', () => {
    writeDist(html, {
      'assets/index-abc.js': 'a',
      'assets/vendor-abc.js': 'b',
      'assets/index-abc.css': 'c',
      'assets/lazy-xyz.js': noise(20000),
    })
    expect(measureInitialAssets(dist).js).toBe(gzipped('a') + gzipped('b'))
  })

  it('fails when index.html references a file the build did not emit', () => {
    writeDist(html, { 'assets/index-abc.js': 'a' })
    expect(() => measureInitialAssets(dist)).toThrow(/vendor-abc\.js/)
  })
})

describe('checkBundleSize', () => {
  const files = {
    'assets/index-abc.js': noise(4000),
    'assets/vendor-abc.js': noise(3000),
    'assets/index-abc.css': noise(2000),
  }

  it('passes when both sizes fit the budget', () => {
    writeDist(html, files)
    const { js, css } = measureInitialAssets(dist)
    const result = checkBundleSize(dist, { jsGzipBytes: js, cssGzipBytes: css })
    expect(result.failures).toEqual([])
  })

  it('reports each asset kind that exceeds its budget', () => {
    writeDist(html, files)
    const { js, css } = measureInitialAssets(dist)
    const result = checkBundleSize(dist, { jsGzipBytes: js - 1, cssGzipBytes: css - 1 })
    expect(result.failures).toHaveLength(2)
    expect(result.failures[0]).toMatch(/JS/)
    expect(result.failures[1]).toMatch(/CSS/)
  })
})
