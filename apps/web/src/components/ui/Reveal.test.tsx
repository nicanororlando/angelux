import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Reveal } from '@/components/ui/Reveal'

type ObserverCallback = (entries: Partial<IntersectionObserverEntry>[]) => void

let callback: ObserverCallback
const disconnect = vi.fn()
const observe = vi.fn()

const installObserver = () => {
  globalThis.IntersectionObserver = class {
    constructor(cb: ObserverCallback) {
      callback = cb
    }
    observe = observe
    disconnect = disconnect
    unobserve = vi.fn()
    takeRecords = () => []
  } as unknown as typeof IntersectionObserver
}

const setReducedMotion = (reduce: boolean) => {
  window.matchMedia = vi.fn((query: string) => ({
    matches: reduce && query === '(prefers-reduced-motion: reduce)',
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

const below = { isIntersecting: false, boundingClientRect: { bottom: 900 } as DOMRect }

describe('Reveal', () => {
  const originalObserver = globalThis.IntersectionObserver
  const originalMatchMedia = window.matchMedia

  beforeEach(() => {
    observe.mockClear()
    disconnect.mockClear()
  })

  afterEach(() => {
    globalThis.IntersectionObserver = originalObserver
    window.matchMedia = originalMatchMedia
  })

  it('is fully visible without IntersectionObserver', () => {
    // @ts-expect-error jsdom does not implement IntersectionObserver
    delete globalThis.IntersectionObserver
    render(<Reveal>Contenido</Reveal>)

    const element = screen.getByText('Contenido')
    expect(element).not.toHaveAttribute('data-revealed')
    expect(element.className).not.toMatch(/opacity-0|translate-y|transition/)
  })

  it('stays hidden until it intersects, then reveals once and disconnects', () => {
    installObserver()
    render(<Reveal delay={2}>Contenido</Reveal>)

    const element = screen.getByText('Contenido')
    expect(element).toHaveAttribute('data-revealed', 'false')
    expect(element.className).toMatch(/(^| )opacity-0/)
    expect(element.style.getPropertyValue('--reveal-delay')).toBe('120ms')

    act(() => callback([below]))
    expect(element).toHaveAttribute('data-revealed', 'false')

    act(() => callback([{ isIntersecting: true }]))
    expect(element).toHaveAttribute('data-revealed', 'true')
    expect(element.className).not.toMatch(/(^| )opacity-0/)
    expect(disconnect).toHaveBeenCalled()

    act(() => callback([below]))
    expect(element).toHaveAttribute('data-revealed', 'true')
  })

  it('reveals content that is already above the viewport', () => {
    installObserver()
    render(<Reveal>Contenido</Reveal>)

    act(() =>
      callback([
        {
          isIntersecting: false,
          boundingClientRect: { bottom: -40 } as DOMRect,
          rootBounds: { top: 0 } as DOMRectReadOnly,
        },
      ]),
    )
    expect(screen.getByText('Contenido')).toHaveAttribute('data-revealed', 'true')
  })

  it('caps the stagger at four items', () => {
    installObserver()
    render(<Reveal delay={9}>Contenido</Reveal>)

    expect(screen.getByText('Contenido').style.getPropertyValue('--reveal-delay')).toBe('180ms')
  })

  it('applies no hidden or transition classes under reduced motion', () => {
    installObserver()
    setReducedMotion(true)
    render(<Reveal>Contenido</Reveal>)

    const element = screen.getByText('Contenido')
    expect(element).not.toHaveAttribute('data-revealed')
    expect(element.className).not.toMatch(/(^| )(opacity-0|translate-y-\d|transition-)/)
    expect(observe).not.toHaveBeenCalled()
  })

  it('renders the requested element and has no accessibility violations', async () => {
    installObserver()
    const { container } = render(
      <ul>
        <Reveal as="li">Uno</Reveal>
      </ul>,
    )

    expect(screen.getByRole('listitem')).toHaveTextContent('Uno')
    expect(await axe(container)).toHaveNoViolations()
  })
})
