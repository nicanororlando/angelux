import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Heading } from '@/components/ui/Heading'

describe('Heading', () => {
  it('uses the level for the semantic tag, independently of the visual size', () => {
    render(
      <Heading level={3} size="display">
        Título
      </Heading>,
    )
    const heading = screen.getByRole('heading', { level: 3, name: 'Título' })
    expect(heading).toHaveClass('text-display')
  })

  it.each([
    [1, 'text-display'],
    [2, 'text-title'],
    [3, 'text-subtitle'],
    [4, 'text-card'],
  ] as const)('defaults level %i to %s', (level, sizeClass) => {
    render(<Heading level={level}>Título</Heading>)
    expect(screen.getByRole('heading', { level })).toHaveClass(sizeClass)
  })

  it('keeps the size when a color class is added', () => {
    render(
      <Heading level={2} className="text-ink">
        Título
      </Heading>,
    )
    expect(screen.getByRole('heading', { level: 2 })).toHaveClass('text-title', 'text-ink')
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<Heading level={2}>Título</Heading>)
    expect(await axe(container)).toHaveNoViolations()
  })
})
