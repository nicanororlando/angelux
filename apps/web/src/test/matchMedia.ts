import { vi } from 'vitest'

type Listener = (event: MediaQueryListEvent) => void

const DARK_QUERY = '(prefers-color-scheme: dark)'
const listeners = new Set<Listener>()
let systemDark = false

// jsdom has no matchMedia; this fake only knows the color-scheme query.
export const installMatchMedia = () => {
  window.matchMedia = vi.fn((query: string) => ({
    get matches() {
      return query === DARK_QUERY && systemDark
    },
    media: query,
    onchange: null,
    addEventListener: (_type: string, listener: Listener) => listeners.add(listener),
    removeEventListener: (_type: string, listener: Listener) => listeners.delete(listener),
    addListener: (listener: Listener) => listeners.add(listener),
    removeListener: (listener: Listener) => listeners.delete(listener),
    dispatchEvent: () => true,
  })) as unknown as typeof window.matchMedia
}

export const setSystemTheme = (theme: 'light' | 'dark') => {
  systemDark = theme === 'dark'
  for (const listener of listeners) {
    listener({ matches: systemDark, media: DARK_QUERY } as MediaQueryListEvent)
  }
}

export const resetMatchMedia = () => {
  systemDark = false
  listeners.clear()
}
