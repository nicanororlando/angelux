import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Button, type ButtonVariant } from '@/components/ui/Button'

describe('Button', () => {
  it('renders a native button of type "button" that handles clicks', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Enviar</Button>)

    const button = screen.getByRole('button', { name: 'Enviar' })
    expect(button).toHaveAttribute('type', 'button')

    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('allows overriding the button type', () => {
    render(<Button type="submit">Enviar</Button>)
    expect(screen.getByRole('button', { name: 'Enviar' })).toHaveAttribute('type', 'submit')
  })

  it('renders a link when an href is provided', () => {
    render(<Button href="#contact">Hablemos</Button>)
    expect(screen.getByRole('link', { name: 'Hablemos' })).toHaveAttribute('href', '#contact')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('does not fire clicks when disabled', async () => {
    const onClick = vi.fn()
    render(
      <Button onClick={onClick} disabled>
        Enviar
      </Button>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('keeps decorative icons out of the accessible name', () => {
    render(<Button icon={<svg data-testid="icon" />}>Hablemos</Button>)
    expect(screen.getByRole('button', { name: 'Hablemos' })).toBeInTheDocument()
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true')
  })

  it('uses the theme-aware foreground on primary and lime', () => {
    render(
      <>
        <Button>Primario</Button>
        <Button variant="lime">Lima</Button>
      </>,
    )
    expect(screen.getByRole('button', { name: 'Primario' })).toHaveClass(
      'bg-primary',
      'text-primary-foreground',
    )
    expect(screen.getByRole('button', { name: 'Lima' })).toHaveClass(
      'bg-lime',
      'text-lime-foreground',
    )
  })

  it('merges a layout className without dropping the variant', () => {
    render(<Button className="w-full">Enviar</Button>)
    expect(screen.getByRole('button', { name: 'Enviar' })).toHaveClass('w-full', 'bg-primary')
  })

  const variants: ButtonVariant[] = ['primary', 'lime', 'outline', 'ghost', 'glass']
  const states: Array<[string, ReactElement]> = [
    ...variants.map((variant): [string, ReactElement] => [
      variant,
      <Button key={variant} variant={variant}>
        Enviar
      </Button>,
    ]),
    ...(['sm', 'md', 'lg'] as const).map((size): [string, ReactElement] => [
      `size ${size}`,
      <Button key={size} size={size}>
        Enviar
      </Button>,
    ]),
    [
      'link',
      <Button key="link" href="#contact">
        Hablemos
      </Button>,
    ],
    [
      'disabled',
      <Button key="disabled" disabled>
        Enviar
      </Button>,
    ],
    [
      'with icon',
      <Button key="icon" icon={<svg />}>
        Hablemos
      </Button>,
    ],
  ]

  it.each(states)('has no accessibility violations (%s)', async (_state, element) => {
    const { container } = render(element)
    expect(await axe(container)).toHaveNoViolations()
  })
})
