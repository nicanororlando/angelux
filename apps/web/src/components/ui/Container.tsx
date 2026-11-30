import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type ContainerSize = 'default' | 'wide'

type ContainerProps = {
  size?: ContainerSize
  className?: string
  children: ReactNode
}

const sizeClasses: Record<ContainerSize, string> = {
  default: 'max-w-site',
  wide: 'max-w-wide',
}

export function Container({ size = 'default', className, children }: ContainerProps) {
  return (
    <div className={cn('mx-auto w-full px-6 lg:px-10', sizeClasses[size], className)}>
      {children}
    </div>
  )
}
