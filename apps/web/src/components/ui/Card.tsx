import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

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
    'border-border bg-surface shadow-card transition-[transform,box-shadow] duration-350 ease-soft hover:-translate-y-1 hover:shadow-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0',
}

export function Card({ as: Tag = 'div', variant = 'default', className, children }: CardProps) {
  return (
    <Tag className={cn('rounded-card border p-6 lg:p-8', variantClasses[variant], className)}>
      {children}
    </Tag>
  )
}
