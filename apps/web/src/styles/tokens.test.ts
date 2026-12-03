import { describe, expect, it } from 'vitest'
import themeCss from '@/styles/theme.css?raw'
import { colors, tokens, type ColorToken, type ThemeName } from '@/styles/tokens'
import { contrastRatio, cssBlock } from '@/test/css'

const cssVariable = (name: string, value: string) => `--${name}: ${value};`

describe('design tokens ↔ theme.css parity', () => {
  const groups: Array<[prefix: string, values: Record<string, string>]> = [
    ['color', colors.light],
    ['font', tokens.font],
    ['radius', tokens.radius],
    ['shadow', tokens.shadow],
    ['ease', tokens.ease],
    ['container', tokens.container],
  ]

  it.each(groups)('mirrors every %s token in theme.css', (prefix, values) => {
    for (const [name, value] of Object.entries(values)) {
      expect(themeCss).toContain(cssVariable(`${prefix}-${name}`, value))
    }
  })

  it('mirrors every text style (size, line height, tracking, weight)', () => {
    for (const [name, style] of Object.entries(tokens.text)) {
      expect(themeCss).toContain(cssVariable(`text-${name}`, style.size))
      expect(themeCss).toContain(cssVariable(`text-${name}--line-height`, style.lineHeight))
      expect(themeCss).toContain(cssVariable(`text-${name}--letter-spacing`, style.letterSpacing))
      expect(themeCss).toContain(cssVariable(`text-${name}--font-weight`, style.fontWeight))
    }
  })

  it('disables the default Tailwind palette so only Angelux colors exist', () => {
    expect(themeCss).toContain('--color-*: initial;')
  })

  it('exposes the light colors as tokens.color', () => {
    expect(tokens.color).toBe(colors.light)
  })
})

describe('dark theme', () => {
  const darkBlock = cssBlock(themeCss, ':root.dark')
  const overrides = Object.entries(colors.dark).filter(
    ([name, value]) => colors.light[name as ColorToken] !== value,
  )

  it('defines the same color names as the light theme', () => {
    expect(Object.keys(colors.dark).sort()).toEqual(Object.keys(colors.light).sort())
  })

  it('declares every dark value that differs from light under :root.dark', () => {
    expect(overrides.length).toBeGreaterThan(0)
    for (const [name, value] of overrides) {
      expect(darkBlock).toContain(cssVariable(`color-${name}`, value))
    }
  })

  it('declares nothing else under :root.dark', () => {
    const declared = darkBlock.match(/--color-[\w-]+:/g) ?? []
    expect(declared).toHaveLength(overrides.length)
    expect(darkBlock).toContain('color-scheme: dark;')
  })
})

type Pair = [foreground: ColorToken, background: ColorToken]

const lightPairs: Pair[] = [
  ['ink', 'surface'],
  ['ink-muted', 'surface'],
  ['ink-subtle', 'surface'],
  ['ink-subtle', 'surface-muted'],
  ['primary-foreground', 'primary'],
  ['primary-foreground', 'primary-hover'],
  ['lime-foreground', 'lime'],
  ['primary', 'primary-soft'],
  ['teal', 'teal-soft'],
  ['ink', 'lavender-soft'],
  ['ink', 'sky-soft'],
  ['ink', 'rose-soft'],
  ['ink', 'amber-soft'],
  ['ink-muted', 'amber-soft'],
  ['ink-subtle', 'amber-soft'],
  ['white', 'deep'],
  ['error', 'surface'],
]

const darkPairs: Pair[] = [
  ['ink', 'surface'],
  ['ink-muted', 'surface'],
  ['ink-subtle', 'surface'],
  ['ink', 'surface-muted'],
  ['ink-muted', 'surface-muted'],
  ['ink-subtle', 'surface-muted'],
  ['primary-foreground', 'primary'],
  ['primary-foreground', 'primary-hover'],
  ['lime-foreground', 'lime'],
  ['primary', 'primary-soft'],
  ['teal', 'teal-soft'],
  ['ink', 'lavender-soft'],
  ['ink', 'sky-soft'],
  ['ink', 'rose-soft'],
  ['ink', 'amber-soft'],
  ['ink-muted', 'amber-soft'],
  ['ink-subtle', 'amber-soft'],
  ['white', 'deep'],
  ['error', 'surface'],
]

describe.each<[ThemeName, Pair[]]>([
  ['light', lightPairs],
  ['dark', darkPairs],
])('color contrast in the %s theme (WCAG AA, 4.5:1)', (theme, pairs) => {
  it.each(pairs)('%s on %s meets 4.5:1', (foreground, background) => {
    expect(
      contrastRatio(colors[theme][foreground], colors[theme][background]),
    ).toBeGreaterThanOrEqual(4.5)
  })
})
