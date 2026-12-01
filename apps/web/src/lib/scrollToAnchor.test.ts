import { afterEach, describe, expect, it, vi } from 'vitest'
import { scrollToAnchor } from '@/lib/scrollToAnchor'

describe('scrollToAnchor', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    window.history.replaceState(null, '', '/')
  })

  it('scrolls to the target on the same page and records the hash', () => {
    document.body.innerHTML = '<section id="services"></section>'
    const navigate = vi.fn()

    scrollToAnchor('/#services', navigate)

    expect(document.getElementById('services')!.scrollIntoView).toHaveBeenCalled()
    expect(window.location.hash).toBe('#services')
    expect(navigate).not.toHaveBeenCalled()
  })

  it('accepts a bare hash', () => {
    document.body.innerHTML = '<section id="contact"></section>'
    scrollToAnchor('#contact', vi.fn())
    expect(window.location.hash).toBe('#contact')
  })

  it('does nothing when the target is missing', () => {
    const navigate = vi.fn()
    scrollToAnchor('/#missing', navigate)
    expect(window.location.hash).toBe('')
    expect(navigate).not.toHaveBeenCalled()
  })

  it('navigates when the anchor lives on another page', () => {
    const navigate = vi.fn()
    scrollToAnchor('/en/#services', navigate)
    expect(navigate).toHaveBeenCalledWith('http://localhost:3000/en/#services')
  })
})
