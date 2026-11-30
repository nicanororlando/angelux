import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, expect, vi } from 'vitest'
import * as axeMatchers from 'vitest-axe/matchers'

expect.extend(axeMatchers)

// jsdom does not implement scrollIntoView.
Element.prototype.scrollIntoView = vi.fn()

// jsdom has no canvas; axe-core probes it for color checks that jsdom cannot evaluate anyway.
HTMLCanvasElement.prototype.getContext = (() => null) as HTMLCanvasElement['getContext']

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})
