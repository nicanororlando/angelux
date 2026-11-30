import 'vitest'
import type { AxeMatchers } from 'vitest-axe'

// vitest-axe only ships typings for the legacy global `Vi` namespace.
declare module 'vitest' {
  interface Assertion<T = any> extends AxeMatchers {}
  interface AsymmetricMatchersContaining extends AxeMatchers {}
}
