import { onCLS, onINP, onLCP, type Metric } from 'web-vitals'

/** Opaque identifiers only; never form values, personal data, or response bodies. */
export type ErrorContext = {
  source: string
  code?: string
}

export type VitalsReport = (metric: Metric) => void

export function reportError(error: unknown, context?: ErrorContext) {
  if (!import.meta.env.DEV) return
  console.error('[telemetry]', error, context)
}

const logMetric: VitalsReport = ({ name, value, rating }) => {
  console.info('[web-vitals]', name, value, rating)
}

/** Reports Core Web Vitals; without a callback it logs in development and does nothing otherwise. */
export function startWebVitals(report?: VitalsReport) {
  const callback = report ?? (import.meta.env.DEV ? logMetric : undefined)
  if (!callback) return
  onCLS(callback)
  onINP(callback)
  onLCP(callback)
}
