import type { ReactNode } from 'react'
import { Container, type ContainerSize } from '@/components/ui/Container'
import { SectionHeader, type SectionHeaderAlign } from '@/components/ui/SectionHeader'
import type { SectionIntro } from '@/data/types'
import { cn } from '@/lib/cn'

export type SectionTone = 'default' | 'muted'

type SectionProps = {
  id: string
  intro?: SectionIntro
  align?: SectionHeaderAlign
  tone?: SectionTone
  containerSize?: ContainerSize
  className?: string
  children?: ReactNode
}

const toneClasses: Record<SectionTone, string> = {
  default: 'bg-surface',
  muted: 'bg-surface-muted',
}

export function Section({
  id,
  intro,
  align,
  tone = 'default',
  containerSize,
  className,
  children,
}: SectionProps) {
  const titleId = intro ? `${id}-title` : undefined

  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={cn('py-[88px] lg:py-[120px]', toneClasses[tone], className)}
    >
      <Container size={containerSize}>
        {intro && <SectionHeader {...intro} titleId={titleId} align={align} />}
        {children && <div className={cn(intro && 'mt-12 lg:mt-16')}>{children}</div>}
      </Container>
    </section>
  )
}
