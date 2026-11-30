import { describe, expect, it } from 'vitest'
import themeCss from '@/styles/theme.css?raw'
import { colors, shadcnAliases, type ColorToken, type ThemeName } from '@/styles/tokens'
import { contrastRatio } from '@/test/css'

const aliases = Object.entries(shadcnAliases) as Array<[string, ColorToken]>

describe('shadcn/ui alias tokens', () => {
  it.each(aliases)('%s points to an existing Angelux color (%s)', (_alias, target) => {
    expect(colors.light).toHaveProperty(target)
  })

  it.each(aliases)('declares --%s and its Tailwind color in theme.css', (alias, target) => {
    expect(themeCss).toContain(`--${alias}: var(--color-${target});`)
    expect(themeCss).toContain(`--color-${alias}: var(--${alias});`)
  })

  it('maps the shadcn radius to the control radius', () => {
    expect(themeCss).toContain('--radius: var(--radius-control);')
  })

  it('declares no raw color values for aliases', () => {
    for (const [alias] of aliases) {
      expect(themeCss).not.toMatch(new RegExp(`--${alias}: #`))
    }
  })
})

describe.each<ThemeName>(['light', 'dark'])('chart colors in the %s theme', (theme) => {
  const charts = aliases.filter(([alias]) => alias.startsWith('chart-'))

  it('defines chart-1 to chart-3', () => {
    expect(charts.map(([alias]) => alias)).toEqual(['chart-1', 'chart-2', 'chart-3'])
  })

  it.each(charts)('%s has at least 3:1 contrast on surface', (_alias, target) => {
    expect(contrastRatio(colors[theme][target], colors[theme].surface)).toBeGreaterThanOrEqual(3)
  })
})
