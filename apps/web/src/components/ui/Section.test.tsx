import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Section } from '@/components/ui/Section'

const intro = {
  eyebrow: 'Casos de uso',
  title: 'Problemas reales que podemos resolver',
  description: 'Ejemplos ilustrativos.',
}

describe('Section', () => {
  it('renders a region named by its intro title, with the anchor id', () => {
    render(
      <Section id="use-cases" intro={intro}>
        <p>Contenido</p>
      </Section>,
    )

    const region = screen.getByRole('region', { name: intro.title })
    expect(region).toHaveAttribute('id', 'use-cases')
    expect(within(region).getByRole('heading', { level: 2, name: intro.title })).toHaveAttribute(
      'id',
      'use-cases-title',
    )
    expect(within(region).getByText(intro.eyebrow)).toBeInTheDocument()
    expect(within(region).getByText(intro.description)).toBeInTheDocument()
    expect(within(region).getByText('Contenido')).toBeInTheDocument()
  })

  it('renders a plain section without an intro', () => {
    const { container } = render(
      <Section id="about">
        <p>Contenido</p>
      </Section>,
    )
    const section = container.querySelector('section')
    expect(section).toHaveAttribute('id', 'about')
    expect(section).not.toHaveAttribute('aria-labelledby')
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
  })

  it('applies the muted tone and start alignment', () => {
    render(<Section id="about" intro={intro} tone="muted" align="start" />)
    const region = screen.getByRole('region', { name: intro.title })
    expect(region).toHaveClass('bg-surface-muted')
    expect(within(region).getByRole('banner', { hidden: true })).toHaveClass('text-left')
  })

  it.each([
    ['with intro', { intro }],
    ['without intro', {}],
    ['muted tone', { intro, tone: 'muted' as const }],
    ['start aligned, wide', { intro, align: 'start' as const, containerSize: 'wide' as const }],
  ])('has no accessibility violations (%s)', async (_state, props) => {
    const { container } = render(
      <Section id="use-cases" {...props}>
        <p>Contenido</p>
      </Section>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
