import type { Metric } from 'web-vitals'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { reportError, startWebVitals } from '@/lib/telemetry'

const vitals = vi.hoisted(() => ({
  onCLS: vi.fn(),
  onINP: vi.fn(),
  onLCP: vi.fn(),
}))

vi.mock('web-vitals', () => vitals)

const metric = { name: 'LCP', value: 1234, rating: 'good', id: 'v1' } as Metric

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('reportError', () => {
  it('logs the error with its context in development', () => {
    vi.stubEnv('DEV', true)
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const error = new Error('boom')

    reportError(error, { source: 'mocks' })

    expect(log).toHaveBeenCalledWith('[telemetry]', error, { source: 'mocks' })
  })

  it('does nothing outside development', () => {
    vi.stubEnv('DEV', false)
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})

    reportError(new Error('boom'))

    expect(log).not.toHaveBeenCalled()
  })
})

describe('startWebVitals', () => {
  it('reports CLS, INP, and LCP to the given callback', () => {
    const report = vi.fn()
    startWebVitals(report)

    for (const register of [vitals.onCLS, vitals.onINP, vitals.onLCP]) {
      expect(register).toHaveBeenCalledWith(report)
    }
  })

  it('logs metrics to the console in development by default', () => {
    vi.stubEnv('DEV', true)
    const log = vi.spyOn(console, 'info').mockImplementation(() => {})

    startWebVitals()
    const report = vitals.onLCP.mock.calls[0][0] as (m: Metric) => void
    report(metric)

    expect(log).toHaveBeenCalledWith('[web-vitals]', 'LCP', 1234, 'good')
  })

  it('registers nothing by default outside development', () => {
    vi.stubEnv('DEV', false)
    startWebVitals()
    expect(vitals.onLCP).not.toHaveBeenCalled()
  })
})
