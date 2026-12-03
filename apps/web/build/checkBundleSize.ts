import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'

export type Budget = { jsGzipBytes: number; cssGzipBytes: number }
export type InitialSize = { js: number; css: number }

const gzipSize = (file: string) => gzipSync(readFileSync(file), { level: 9 }).length

/** Gzipped bytes of the scripts and styles that index.html loads; lazy chunks are not part of it. */
export function measureInitialAssets(distDir: string): InitialSize {
  const html = readFileSync(join(distDir, 'index.html'), 'utf8')
  const references = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(js|css))"/g)]
  const size: InitialSize = { js: 0, css: 0 }

  for (const [, path, kind] of references) {
    try {
      size[kind as 'js' | 'css'] += gzipSize(join(distDir, path!))
    } catch {
      throw new Error(`index.html references ${path}, which the build did not emit`)
    }
  }
  return size
}

export function checkBundleSize(distDir: string, budget: Budget) {
  const size = measureInitialAssets(distDir)
  const failures: string[] = []
  if (size.js > budget.jsGzipBytes) {
    failures.push(`Initial JS is ${size.js} B gzip, over the ${budget.jsGzipBytes} B budget`)
  }
  if (size.css > budget.cssGzipBytes) {
    failures.push(`Initial CSS is ${size.css} B gzip, over the ${budget.cssGzipBytes} B budget`)
  }
  return { size, failures }
}

// `node build/checkBundleSize.ts` after `vite build`; the budget lives in build/budget.json.
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = fileURLToPath(new URL('..', import.meta.url))
  const { budget } = JSON.parse(readFileSync(join(root, 'build/budget.json'), 'utf8')) as {
    budget: Budget
  }
  const { size, failures } = checkBundleSize(join(root, 'dist'), budget)

  if (failures.length > 0) {
    console.error(failures.join('\n'))
    console.error('Raise build/budget.json only with a reason recorded in the spec.')
    process.exit(1)
  }
  console.log(
    `Initial bundle within budget: JS ${size.js}/${budget.jsGzipBytes} B, CSS ${size.css}/${budget.cssGzipBytes} B (gzip)`,
  )
}
