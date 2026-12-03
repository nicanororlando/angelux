import { ArrowRight, Check } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Heading } from '@/components/ui/Heading'
import type { UseCase, UseCasesCopy } from '@/data/types'

type UseCasePanelProps = {
  item: UseCase
  copy: UseCasesCopy
  /** Title of the service this example belongs to. */
  serviceTitle?: string
}

const labelClasses = 'mb-1 font-mono text-eyebrow uppercase'

/** One example as a before → after story: today's problem, the Angelux solution, and the benefit. */
export function UseCasePanel({ item, copy, serviceTitle }: UseCasePanelProps) {
  return (
    <Card as="article" className="flex h-full flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        <Badge tone="neutral">{copy.badge}</Badge>
        {serviceTitle && <Badge>{serviceTitle}</Badge>}
      </div>
      <Heading level={3} className="text-ink">
        {item.title}
      </Heading>
      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-control bg-amber-soft p-4">
          <dt className={`${labelClasses} text-ink-subtle`}>{copy.problemLabel}</dt>
          <dd className="text-ink-muted">{item.problem}</dd>
        </div>
        <div className="relative rounded-control bg-primary-soft p-4">
          <dt className={`${labelClasses} text-primary`}>
            <span
              aria-hidden="true"
              className="absolute -top-5 left-1/2 inline-flex size-7 -translate-x-1/2 rotate-90 items-center justify-center rounded-full bg-primary text-primary-foreground sm:top-1/2 sm:-left-5 sm:translate-x-0 sm:-translate-y-1/2 sm:rotate-0"
            >
              <ArrowRight size={16} />
            </span>
            {copy.solutionLabel}
          </dt>
          <dd className="text-ink">{item.solution}</dd>
        </div>
        <div className="border-t border-border pt-4 sm:col-span-2">
          <dt className={`${labelClasses} flex items-center gap-1.5 text-ink-subtle`}>
            <Check aria-hidden="true" size={16} className="text-primary" />
            {copy.benefitLabel}
          </dt>
          <dd className="text-ink">{item.benefit}</dd>
        </div>
      </dl>
    </Card>
  )
}
