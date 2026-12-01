import { describe, expect, it } from 'vitest'
import { cn } from '@/lib/cn'

describe('cn', () => {
  it('joins conditional classes', () => {
    const hidden = false
    expect(cn('a', hidden && 'b', undefined, ['c', { d: true, e: false }])).toBe('a c d')
  })

  it('keeps a custom text size together with a text color', () => {
    expect(cn('text-display', 'text-ink')).toBe('text-display text-ink')
    expect(cn('text-eyebrow text-primary', 'text-lead')).toBe('text-primary text-lead')
  })

  it('lets the last color win', () => {
    expect(cn('text-ink', 'text-primary')).toBe('text-primary')
  })

  it.each([
    ['rounded-chip', 'rounded-panel'],
    ['rounded-control', 'rounded-lg'],
    ['shadow-card', 'shadow-card-hover'],
    ['shadow-panel', 'shadow-card'],
  ])('resolves the conflict between %s and %s', (first, second) => {
    expect(cn(first, second)).toBe(second)
  })
})
