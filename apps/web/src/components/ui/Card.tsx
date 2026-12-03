import type { ReactNode } from 'react'
import { PointerGlow } from '@/components/ui/PointerGlow'
import { cn } from '@/lib/cn'
import { trackPointerGlow } from '@/lib/pointerGlow'

export type CardVariant = 'default' | 'muted' | 'interactive'

type CardProps = {
  as?: 'div' | 'article' | 'li'
  variant?: CardVariant
  className?: string
  children: ReactNode
}

const variantClasses: Record<CardVariant, string> = {
  default: 'border-border bg-surface shadow-card',
  muted: 'border-transparent bg-surface-muted',
  interactive:
    'group/glow relative isolate overflow-hidden border-border bg-surface shadow-card transition-[transform,box-shadow,border-color] duration-350 ease-soft hover:-translate-y-1 hover:border-border-strong hover:shadow-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0',
}

export function Card({ as: Tag = 'div', variant = 'default', className, children }: CardProps) {
  const interactive = variant === 'interactive'

  return (
    <Tag
      onPointerMove={interactive ? trackPointerGlow : undefined}
      className={cn('rounded-card border p-6 lg:p-8', variantClasses[variant], className)}
    >
      {interactive && <PointerGlow />}
      {children}
    </Tag>
  )
}
