import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Card } from '@/components/ui/Card'
import { GlowPanel } from '@/components/ui/GlowPanel'

const glowPosition = (element: HTMLElement) => [
  element.style.getPropertyValue('--glow-x'),
  element.style.getPropertyValue('--glow-y'),
]

describe('pointer glow', () => {
  it('follows the mouse inside an interactive card, relative to the card', () => {
    render(
      <Card as="article" variant="interactive">
        Contenido
      </Card>,
    )
    const card = screen.getByRole('article')
    card.getBoundingClientRect = () => ({ left: 100, top: 40 }) as DOMRect

    fireEvent.pointerMove(card, { pointerType: 'mouse', clientX: 160.4, clientY: 90 })

    expect(glowPosition(card)).toEqual(['60px', '50px'])
    expect(card.querySelector('[aria-hidden="true"]')).toBeInTheDocument()
  })

  it('ignores touch, so scrolling with a finger writes nothing', () => {
    render(
      <Card as="article" variant="interactive">
        Contenido
      </Card>,
    )
    const card = screen.getByRole('article')

    fireEvent.pointerMove(card, { pointerType: 'touch', clientX: 10, clientY: 10 })

    expect(glowPosition(card)).toEqual(['', ''])
  })

  it('is not added to cards that are not interactive', () => {
    render(<Card as="article">Contenido</Card>)
    const card = screen.getByRole('article')

    fireEvent.pointerMove(card, { pointerType: 'mouse', clientX: 10, clientY: 10 })

    expect(glowPosition(card)).toEqual(['', ''])
    expect(card.querySelector('[aria-hidden="true"]')).not.toBeInTheDocument()
  })

  it('follows the mouse inside a glow panel and has no accessibility violations', async () => {
    const { container } = render(<GlowPanel data-testid="panel">Contenido</GlowPanel>)
    const panel = screen.getByTestId('panel')

    fireEvent.pointerMove(panel, { pointerType: 'mouse', clientX: 12, clientY: 34 })

    expect(glowPosition(panel)).toEqual(['12px', '34px'])
    expect(await axe(container)).toHaveNoViolations()
  })
})
