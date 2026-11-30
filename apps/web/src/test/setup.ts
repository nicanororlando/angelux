import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, expect, vi } from 'vitest'
import * as axeMatchers from 'vitest-axe/matchers'
import { server } from '@/mocks/server'
import { installMatchMedia, resetMatchMedia } from '@/test/matchMedia'

expect.extend(axeMatchers)

// jsdom does not implement scrollIntoView.
Element.prototype.scrollIntoView = vi.fn()

// jsdom has no canvas; axe-core probes it for color checks that jsdom cannot evaluate anyway.
HTMLCanvasElement.prototype.getContext = (() => null) as HTMLCanvasElement['getContext']

// Radix popovers measure their content with ResizeObserver, which jsdom lacks.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

installMatchMedia()

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  server.resetHandlers()
  resetMatchMedia()
  localStorage.clear()
  document.documentElement.className = ''
})

afterAll(() => server.close())
