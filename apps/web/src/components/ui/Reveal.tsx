import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

type RevealTag = 'div' | 'header' | 'li' | 'article'
type RevealDuration = 'base' | 'slow'

type RevealProps = {
  as?: RevealTag
  /** Position in a group; the stagger stops growing after the fourth item. */
  delay?: number
  duration?: RevealDuration
  className?: string
  children: ReactNode
}

const MAX_STAGGER_STEPS = 3
const STAGGER_STEP_MS = 60
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

const durationClasses: Record<RevealDuration, string> = {
  base: 'duration-350',
  slow: 'duration-550',
}

const canAnimate = () =>
  typeof IntersectionObserver !== 'undefined' && !window.matchMedia(REDUCED_MOTION_QUERY).matches

/**
 * Fades and lifts its content once when it first scrolls into view. Content is fully visible
 * (no hidden state at all) without IntersectionObserver or under prefers-reduced-motion.
 * Only opacity and translate change, so it never shifts the layout.
 */
export function Reveal({
  as: Tag = 'div',
  delay = 0,
  duration = 'base',
  className,
  children,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null)
  const [state, setState] = useState<'static' | 'hidden' | 'revealed'>('static')

  useLayoutEffect(() => {
    const element = ref.current
    if (!element || !canAnimate()) return

    setState('hidden')
    const observer = new IntersectionObserver((entries) => {
      const shouldReveal = entries.some(
        (entry) =>
          entry.isIntersecting || entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0),
      )
      if (!shouldReveal) return
      setState('revealed')
      observer.disconnect()
    })
    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  const style = {
    '--reveal-delay': `${Math.min(delay, MAX_STAGGER_STEPS) * STAGGER_STEP_MS}ms`,
  } as CSSProperties

  return (
    <Tag
      ref={ref as never}
      style={style}
      data-revealed={state === 'static' ? undefined : state === 'revealed'}
      className={cn(
        state !== 'static' &&
          cn(
            'transition-[opacity,translate] delay-(--reveal-delay) ease-soft motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none',
            durationClasses[duration],
          ),
        state === 'hidden' && 'translate-y-3 opacity-0',
        className,
      )}
    >
      {children}
    </Tag>
  )
}
