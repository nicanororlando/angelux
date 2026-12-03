import { Check } from 'lucide-react'
import { ServiceVisual } from '@/components/sections/services/ServiceVisual'
import { Card } from '@/components/ui/Card'
import { Heading } from '@/components/ui/Heading'
import type { ServiceItem } from '@/data/types'

export function ServiceCard({ service }: { service: ServiceItem }) {
  return (
    <Card as="article" variant="interactive" className="flex h-full flex-col gap-4">
      <ServiceVisual icon={service.icon} />
      <Heading level={3} size="card" className="mt-3 text-ink">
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
