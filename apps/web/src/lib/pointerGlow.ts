import type { PointerEvent } from 'react'

/**
 * Stores the mouse position, relative to the element, in `--glow-x` / `--glow-y` so a `PointerGlow`
 * child can follow it. Writes two custom properties and never re-renders. Touch and pen are skipped.
 */
export function trackPointerGlow(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return
  const element = event.currentTarget
  const rect = element.getBoundingClientRect()
  element.style.setProperty('--glow-x', `${Math.round(event.clientX - rect.left)}px`)
  element.style.setProperty('--glow-y', `${Math.round(event.clientY - rect.top)}px`)
}
