import { Heading, type HeadingLevel } from '@/components/ui/Heading'
import { Reveal } from '@/components/ui/Reveal'
import { cn } from '@/lib/cn'

export type SectionHeaderAlign = 'center' | 'start'

type SectionHeaderProps = {
  title: string
  eyebrow?: string
  description?: string
  titleId?: string
  level?: Extract<HeadingLevel, 2 | 3>
  align?: SectionHeaderAlign
  className?: string
}

const alignClasses: Record<SectionHeaderAlign, string> = {
  center: 'mx-auto items-center text-center',
  start: 'items-start text-left',
}

export function SectionHeader({
  title,
  eyebrow,
  description,
  titleId,
  level = 2,
  align = 'center',
  className,
}: SectionHeaderProps) {
  return (
    <Reveal
      as="header"
      duration="slow"
      className={cn('flex max-w-3xl flex-col gap-4', alignClasses[align], className)}
    >
      {eyebrow && <p className="font-mono text-eyebrow text-primary uppercase">{eyebrow}</p>}
      <Heading level={level} id={titleId} className="max-w-[22ch] text-ink">
        {title}
      </Heading>
      {description && <p className="max-w-[62ch] text-lead text-ink-muted">{description}</p>}
    </Reveal>
  )
}
