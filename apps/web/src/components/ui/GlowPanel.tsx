import type { HTMLAttributes, ReactNode } from 'react'
import { PointerGlow } from '@/components/ui/PointerGlow'
import { cn } from '@/lib/cn'
import { trackPointerGlow } from '@/lib/pointerGlow'

type GlowPanelProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section'
  children: ReactNode
}

/** Signature deep-green panel with radial glow, dot grid and grain texture (same in both themes). */
export function GlowPanel({ as: Tag = 'div', className, children, ...rest }: GlowPanelProps) {
  return (
    <Tag
      onPointerMove={trackPointerGlow}
      {...rest}
      className={cn(
        'group/glow relative isolate overflow-hidden rounded-panel bg-glow-panel text-white shadow-panel',
        className,
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-dot-grid" />
      <PointerGlow className="size-160" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grain opacity-10 mix-blend-overlay"
      />
      {children}
    </Tag>
  )
}
