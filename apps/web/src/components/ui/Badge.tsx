import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type BadgeTone = 'primary' | 'lime' | 'teal' | 'neutral'

type BadgeProps = {
  tone?: BadgeTone
  className?: string
  children: ReactNode
}

const toneClasses: Record<BadgeTone, string> = {
  primary: 'bg-primary-soft text-primary',
  lime: 'bg-lime text-lime-foreground',
  teal: 'bg-teal-soft text-teal',
  neutral: 'bg-surface-muted text-ink-muted',
}

export function Badge({ tone = 'primary', className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-chip px-2 py-0.5 text-[0.78125rem] leading-5 font-semibold',
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
