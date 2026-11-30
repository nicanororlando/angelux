import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { useScrolled } from '@/hooks/useScrolled'

const scrollTo = (y: number) => {
  act(() => {
    window.scrollY = y
    window.dispatchEvent(new Event('scroll'))
  })
}

describe('useScrolled', () => {
  afterEach(() => {
    window.scrollY = 0
  })

  it('reports whether the page is scrolled past the threshold', () => {
    const { result } = renderHook(() => useScrolled(8))
    expect(result.current).toBe(false)

    scrollTo(40)
    expect(result.current).toBe(true)

    scrollTo(8)
    expect(result.current).toBe(false)
  })

  it('defaults to any scroll at all', () => {
    const { result } = renderHook(() => useScrolled())
    scrollTo(1)
    expect(result.current).toBe(true)
  })
})
