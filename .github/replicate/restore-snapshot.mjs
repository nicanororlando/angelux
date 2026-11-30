// Recreates the project files stored in project-snapshot.md, byte for byte.
// Usage: node .github/replicate/restore-snapshot.mjs [--dry-run | --verify] [--force]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const SNAPSHOT_PATH = join(ROOT, '.github', 'replicate', 'project-snapshot.md')

const args = new Set(process.argv.slice(2))
const mode = args.has('--verify') ? 'verify' : args.has('--dry-run') ? 'dry-run' : 'write'
const force = args.has('--force')

const HEADER = /^### File: `(.+)`$/
const FENCE_OPEN = /^(`{3,})[^`]*$/

function parseSnapshot(text) {
  const lines = text.split('\n')
  const files = []
  for (let i = 0; i < lines.length; i++) {
    const header = HEADER.exec(lines[i])
    if (!header) continue

    const path = header[1]
    let empty = false
    let noFinalNewline = false
    i++
    for (; lines[i]?.startsWith('<!-- '); i++) {
      if (lines[i] === '<!-- empty-file -->') empty = true
      if (lines[i] === '<!-- no-final-newline -->') noFinalNewline = true
    }

    const fence = FENCE_OPEN.exec(lines[i] ?? '')?.[1]
    if (!fence) throw new Error(`Missing opening fence for ${path}`)
    const body = []
    for (i++; i < lines.length && lines[i] !== fence; i++) body.push(lines[i])
    if (i >= lines.length) throw new Error(`Missing closing fence for ${path}`)

    const content = empty ? '' : body.join('\n') + (noFinalNewline ? '' : '\n')
    files.push({ path, content })
  }
  return files
}

function resolveTarget(path) {
  const target = resolve(ROOT, path)
  const rel = relative(ROOT, target)
  if (rel.startsWith('..') || rel.startsWith(`.github${sep}`) || isAbsolute(rel)) {
    throw new Error(`Refusing to write outside the project or into .github/: ${path}`)
  }
  return target
}

const snapshotText = readFileSync(SNAPSHOT_PATH, 'utf8')
const files = parseSnapshot(snapshotText)
const declared = Number(/\*\*Files:\*\* (\d+)/.exec(snapshotText)?.[1])
if (files.length !== declared) {
  throw new Error(`Snapshot declares ${declared} files but contains ${files.length}`)
}

const status = files.map(({ path, content }) => {
  const target = resolveTarget(path)
  if (!existsSync(target)) return { path, content, target, state: 'missing' }
  const same = readFileSync(target, 'utf8') === content
  return { path, content, target, state: same ? 'identical' : 'different' }
})
const missing = status.filter((file) => file.state === 'missing')
const different = status.filter((file) => file.state === 'different')

if (mode === 'verify') {
  for (const file of [...missing, ...different]) console.error(`${file.state}: ${file.path}`)
  if (missing.length || different.length) process.exit(1)
  console.log(`All ${files.length} files match the snapshot.`)
  process.exit(0)
}

if (different.length && !force) {
  for (const file of different) console.error(`exists with different content: ${file.path}`)
  console.error('Nothing was written. Re-run with --force to overwrite these files.')
  process.exit(1)
}

const toWrite = [...missing, ...different]
for (const file of toWrite) {
  if (mode === 'dry-run') {
    console.log(`would write: ${file.path}`)
    continue
  }
  mkdirSync(dirname(file.target), { recursive: true })
  writeFileSync(file.target, file.content, 'utf8')
}

const verb = mode === 'dry-run' ? 'Would write' : 'Wrote'
console.log(`${verb} ${toWrite.length} files; ${files.length - toWrite.length} already matched.`)
