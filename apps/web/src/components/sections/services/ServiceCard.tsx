import { Check, Code, Compass, Sparkles, Workflow, type LucideIcon } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Heading } from '@/components/ui/Heading'
import type { ServiceIcon, ServiceItem } from '@/data/types'

const icons: Record<ServiceIcon, LucideIcon> = {
  code: Code,
  sparkles: Sparkles,
  workflow: Workflow,
  compass: Compass,
}

export function ServiceCard({ service }: { service: ServiceItem }) {
  const Icon = icons[service.icon]

  return (
    <Card as="article" variant="interactive" className="flex h-full flex-col gap-4">
      <span
        aria-hidden="true"
        className="inline-flex size-11 items-center justify-center rounded-control bg-primary-soft text-primary"
      >
        <Icon size={22} />
      </span>
      <Heading level={3} size="card" className="text-ink">
        {service.title}
      </Heading>
      <p className="text-ink-muted">{service.outcome}</p>
      <ul className="mt-auto flex flex-col gap-2 border-t border-border pt-4 text-sm text-ink">
        {service.offerings.map((offering) => (
          <li key={offering} className="flex gap-2">
            <Check aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-primary" />
            {offering}
          </li>
        ))}
      </ul>
    </Card>
  )
}
