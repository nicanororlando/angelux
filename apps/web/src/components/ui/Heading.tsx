import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type HeadingLevel = 1 | 2 | 3 | 4
export type HeadingSize = 'display' | 'title' | 'subtitle' | 'card'

type HeadingProps = {
  level: HeadingLevel
  /** Visual size; defaults to the size matching the level. */
  size?: HeadingSize
  id?: string
  className?: string
  children: ReactNode
}

const defaultSizeByLevel: Record<HeadingLevel, HeadingSize> = {
  1: 'display',
  2: 'title',
  3: 'subtitle',
  4: 'card',
}

const sizeClasses: Record<HeadingSize, string> = {
  display: 'text-display',
  title: 'text-title',
  subtitle: 'text-subtitle',
  card: 'text-card',
}

export function Heading({ level, size, id, className, children }: HeadingProps) {
  const Tag = `h${level}` as const
  return (
    <Tag id={id} className={cn(sizeClasses[size ?? defaultSizeByLevel[level]], className)}>
      {children}
    </Tag>
  )
}
